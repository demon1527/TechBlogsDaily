"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createArticle,
  type ArticleInput,
} from "../../../lib/firebase/articles";
import { sanitizeArticleHtml } from "../../../lib/security/sanitize";
import { subscribeToAuthors, type Author } from "../../../lib/firebase/authors";
import { subscribeToMediaItems, type MediaItem } from "../../../lib/firebase/media";
import {
  isSafeImageUrl,
  normalizeLinkUrl,
} from "../../../lib/security/urls";

const categories = [
  "Artificial Intelligence",
  "Technology",
  "Science",
  "Engineering",
  "Space",
  "Innovation",
  "Gadgets",
];

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function NewArticlePage() {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("Technology");
  const [author, setAuthor] = useState("");
  const [authors, setAuthors] = useState<Author[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
const [previewContent, setPreviewContent] = useState("");

  useEffect(() => {
    const unsubscribeAuthors = subscribeToAuthors(
      setAuthors,
      (error) => console.error("Author suggestions failed to load:", error),
    );
    const unsubscribeMedia = subscribeToMediaItems(
      setMediaItems,
      (error) => console.error("Media suggestions failed to load:", error),
    );
    return () => {
      unsubscribeAuthors();
      unsubscribeMedia();
    };
  }, []);

  function updateTitle(value: string) {
    setTitle(value);

    if (!slugEdited) {
      setSlug(generateSlug(value));
    }
  }

  function formatText(command: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  }

  function insertLink() {
    const url = window.prompt("Enter the URL:");

    if (!url) return;

    const safeUrl = normalizeLinkUrl(url);

    if (!safeUrl) {
      setError("Links must be web (http/https) or email (mailto:) addresses.");
      return;
    }

    formatText("createLink", safeUrl);
  }
  function openPreview() {
  const content = editorRef.current?.innerHTML.trim() ?? "";

  setPreviewContent(sanitizeArticleHtml(content));
  setPreviewOpen(true);
}

  async function handleSave(status: ArticleInput["status"]) {
    setError("");

    const content = editorRef.current?.innerHTML.trim() ?? "";

    if (!title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    if (!slug.trim()) {
      setError("Please enter an article slug.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter an article description.");
      return;
    }

    if (!author.trim()) {
      setError("Please enter the author name before saving or publishing.");
      return;
    }

    if (!content || content === "<br>") {
      setError("Please write some article content.");
      return;
    }

    if (!isSafeImageUrl(imageUrl.trim())) {
      setError("The image URL must start with https://");
      return;
    }

    if (status === "scheduled" && !scheduledAt) {
      setError("Please select a publication date and time.");
      return;
    }

    const scheduleDate = scheduledAt
      ? new Date(scheduledAt)
      : null;

    if (
      status === "scheduled" &&
      (!scheduleDate ||
        Number.isNaN(scheduleDate.getTime()) ||
        scheduleDate.getTime() <= Date.now())
    ) {
      setError("Please select a future publication date.");
      return;
    }

    const article: ArticleInput = {
      title: title.trim(),
      slug: slug.trim(),
      description: description.trim(),
      content,
      category,
      imageUrl: imageUrl.trim(),
      author: author.trim(),
      status,
      scheduledAt: status === "scheduled" ? scheduleDate : null,
    };

    try {
      setSaving(true);

      await createArticle(article);

      router.push("/admin/articles");
    } catch (err) {
      console.error("Article creation failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the article.",
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #dedede",
    borderRadius: "9px",
    fontSize: "14px",
    background: "#fff",
    color: "#171717",
    outline: "none",
  } as const;

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "8px",
    color: "#333",
  } as const;

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ARTICLES / NEW POST</p>
          <h1>Create article</h1>
          <p>Write, prepare and publish your next article.</p>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 290px",
          gap: "22px",
          alignItems: "start",
        }}
      >
        <section className="tp-admin-card" style={{ padding: "24px" }}>
          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>Article title</label>
            <input
              style={{ ...inputStyle, fontSize: "18px", fontWeight: 600 }}
              placeholder="Enter your article title..."
              value={title}
              onChange={(e) => updateTitle(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>URL Slug</label>
            <input
              style={inputStyle}
              placeholder="article-url-slug"
              value={slug}
              onChange={(e) => {
                setSlug(generateSlug(e.target.value));
                setSlugEdited(true);
              }}
            />
          </div>

          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>Short description</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "95px",
                resize: "vertical",
              }}
              placeholder="Write a short article description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label style={labelStyle}>Article content</label>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "7px",
                padding: "10px",
                background: "#f5f5f5",
                border: "1px solid #dedede",
                borderBottom: "none",
                borderRadius: "9px 9px 0 0",
              }}
            >
              {[
                ["Bold", "bold"],
                ["Italic", "italic"],
                ["Underline", "underline"],
                ["H2", "formatBlock", "h2"],
                ["H3", "formatBlock", "h3"],
                ["Bullets", "insertUnorderedList"],
                ["Numbers", "insertOrderedList"],
              ].map(([label, command, value]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => formatText(command, value)}
                  style={{
                    padding: "7px 11px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    background: "#fff",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {label}
                </button>
              ))}

              <button
                type="button"
                onClick={insertLink}
                style={{
                  padding: "7px 11px",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                  background: "#fff",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                Link
              </button>
            </div>

            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Start writing your article..."
              style={{
                minHeight: "420px",
                padding: "20px",
                border: "1px solid #dedede",
                borderRadius: "0 0 9px 9px",
                background: "#fff",
                color: "#171717",
                fontSize: "15px",
                lineHeight: 1.8,
                outline: "none",
              }}
            />
          </div>
        </section>

        <aside style={{ display: "grid", gap: "18px" }}>
          <section className="tp-admin-card" style={{ padding: "20px" }}>
            <h3 style={{ marginTop: 0, marginBottom: "18px" }}>
              Publishing
            </h3>

            <div style={{ marginBottom: "18px" }}>
              <label style={labelStyle}>Category</label>
              <select
                style={inputStyle}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label style={labelStyle}>Author</label>
              <input
                style={inputStyle}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name"
                list="article-author-suggestions"
              />
              <datalist id="article-author-suggestions">
                {authors.map((item) => (
                  <option key={item.id} value={item.name} />
                ))}
              </datalist>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label style={labelStyle}>Featured image URL</label>
              <input
                style={inputStyle}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                list="article-media-suggestions"
              />
              <datalist id="article-media-suggestions">
                {mediaItems.map((item) => (
                  <option key={item.id} value={item.url} label={item.title} />
                ))}
              </datalist>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Schedule publication</label>
              <input
                type="datetime-local"
                style={inputStyle}
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
              <p style={{ fontSize: "12px", color: "#777", lineHeight: 1.5, marginTop: "7px" }}>
                Entered in your local timezone. Automatic publishing runs every five minutes (UTC).
              </p>
            </div>

            {error && (
              <p
                style={{
                  color: "#c62828",
                  fontSize: "13px",
                  lineHeight: 1.5,
                  marginBottom: "15px",
                }}
              >
                {error}
              </p>
            )}

            <button
              type="button"
              className="tp-btn"
              disabled={saving}
              onClick={() => handleSave("draft")}
              style={{
                width: "100%",
                marginBottom: "10px",
                cursor: saving ? "wait" : "pointer",
              }}
            >
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              type="button"
              className="tp-btn"
              disabled={saving}
              onClick={() => handleSave("published")}
              style={{
                width: "100%",
                marginBottom: "10px",
                cursor: saving ? "wait" : "pointer",
              }}
            >
              Publish Now
            </button>

            <button
              type="button"
              className="tp-btn"
              disabled={saving}
              onClick={() => handleSave("scheduled")}
              style={{
                width: "100%",
                cursor: saving ? "wait" : "pointer",
              }}
            >
              Schedule Post
            </button>
          </section>

          <section className="tp-admin-card" style={{ padding: "20px" }}>
            <h3 style={{ marginTop: 0 }}>Preview</h3>

            <p style={{ fontSize: "13px", color: "#777" }}>
              {category}
            </p>

            <h2 style={{ fontSize: "18px", lineHeight: 1.4 }}>
              {title || "Your article title"}
            </h2>

            <p style={{ fontSize: "13px", color: "#777", lineHeight: 1.6 }}>
              {description || "Your article description will appear here."}
            </p>

            {imageUrl && (
              <img
                src={imageUrl}
                alt="Featured image preview"
                style={{
                  width: "100%",
                  borderRadius: "8px",
                  marginTop: "10px",
                }}
              />
            )}
            <button
  type="button"
  className="tp-btn"
  onClick={openPreview}
  style={{
    width: "100%",
    marginTop: "16px",
    cursor: "pointer",
  }}
>
  Open Full Preview
</button>
          </section>
        </aside>
      </div>

      <div style={{ marginTop: "22px" }}>
        <Link href="/admin/articles" className="tp-btn">
          ← Back to articles
        </Link>
      </div>
       {previewOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "#f5f5f5",
            overflowY: "auto",
            padding: "24px",
          }}
        >
          <div
            style={{
              maxWidth: "850px",
              margin: "0 auto",
            }}
          >
            <button
              type="button"
              className="tp-btn"
              onClick={() => setPreviewOpen(false)}
              style={{ marginBottom: "25px" }}
            >
              ← Back to Editor
            </button>

            <article
              style={{
                background: "#fff",
                padding: "clamp(22px, 5vw, 55px)",
                borderRadius: "14px",
                boxShadow: "0 5px 25px rgba(0,0,0,0.06)",
              }}
            >
              <p
                style={{
                  color: "#b58a00",
                  fontWeight: 700,
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {category}
              </p>

              <h1
                style={{
                  fontSize: "clamp(30px, 5vw, 46px)",
                  lineHeight: 1.2,
                  color: "#171717",
                  margin: "15px 0",
                }}
              >
                {title || "Your article title"}
              </h1>

              <p
                style={{
                  fontSize: "17px",
                  lineHeight: 1.7,
                  color: "#666",
                }}
              >
                {description}
              </p>

              <div
                style={{
                  margin: "22px 0",
                  color: "#888",
                  fontSize: "13px",
                  borderBottom: "1px solid #eee",
                  paddingBottom: "18px",
                }}
              >
                By {author || "Admin"} ·{" "}
                {new Date().toLocaleDateString()}
              </div>

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={title || "Article featured image"}
                  style={{
                    width: "100%",
                    maxHeight: "430px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    marginBottom: "30px",
                  }}
                />
              )}

              <div
                style={{
                  color: "#292929",
                  fontSize: "16px",
                  lineHeight: 1.9,
                  overflowWrap: "anywhere",
                }}
                dangerouslySetInnerHTML={{
                  __html: previewContent,
                }}
              />
            </article>

            <button
              type="button"
              className="tp-btn"
              onClick={() => setPreviewOpen(false)}
              style={{ marginTop: "25px" }}
            >
              ← Back to Editor
            </button>
          </div>
        </div>
      )}
    </>
  );
}