"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getArticleById,
  updateArticle,
  type Article,
  type ArticleInput,
  type ArticleStatus,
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

function toLocalDateTime(date: Date | null) {
  if (!date) return "";

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );

  return local.toISOString().slice(0, 16);
}

export default function EditArticlePage() {
  const [id, setId] = useState("");
  const router = useRouter();

  useEffect(() => {
    setId(new URLSearchParams(window.location.search).get("id") ?? "");
  }, []);
  const editorRef = useRef<HTMLDivElement>(null);

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("Technology");
  const [author, setAuthor] = useState("");
  const [authors, setAuthors] = useState<Author[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState<ArticleStatus>("draft");
  const [scheduledAt, setScheduledAt] = useState("");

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

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("No article ID was provided. Return to the articles list and choose Edit.");
      return;
    }

    setLoading(true);
    async function loadArticle() {
      try {
        const found = await getArticleById(id);

        if (!found) {
          setArticle(null);
          return;
        }

        setArticle(found);
        setTitle(found.title);
        setSlug(found.slug);
        setDescription(found.description);
        setImageUrl(found.imageUrl);
        setCategory(found.category);
        setAuthor(found.author ?? "");
        setStatus(found.status);
        setScheduledAt(toLocalDateTime(found.scheduledAt));

        if (editorRef.current) {
          editorRef.current.innerHTML = sanitizeArticleHtml(found.content);
        }
      } catch (err) {
        console.error("Failed to load article:", err);
        setError("Unable to load this article.");
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [id]);

  useEffect(() => {
    if (article && editorRef.current) {
      editorRef.current.innerHTML = sanitizeArticleHtml(article.content);
    }
  }, [article]);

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

  async function handleSave(
    nextStatus: ArticleStatus = status,
  ) {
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

    if (nextStatus === "scheduled" && !scheduledAt) {
      setError("Please select a publication date and time.");
      return;
    }

    const scheduleDate = scheduledAt
      ? new Date(scheduledAt)
      : null;

    if (
      nextStatus === "scheduled" &&
      (!scheduleDate ||
        Number.isNaN(scheduleDate.getTime()) ||
        scheduleDate.getTime() <= Date.now())
    ) {
      setError("Please select a future publication date.");
      return;
    }

    const updatedArticle: ArticleInput = {
      title: title.trim(),
      slug: slug.trim(),
      description: description.trim(),
      content,
      imageUrl: imageUrl.trim(),
      category,
      author: author.trim(),
      status: nextStatus,
      scheduledAt:
        nextStatus === "scheduled" ? scheduleDate : null,
      publishedAt:
        nextStatus === "published"
          ? article?.publishedAt ?? null
          : null,
    };

    try {
      setSaving(true);

      await updateArticle(id, updatedArticle);

      router.push("/admin/articles");
    } catch (err) {
      console.error("Article update failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the article.",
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

  if (loading) {
    return (
      <section className="tp-admin-card">
        <p>Loading article...</p>
      </section>
    );
  }

  if (!article) {
    return (
      <>
        <header className="tp-admin-heading">
          <div>
            <p className="tp-admin-eyebrow">ARTICLES</p>
            <h1>Article not found</h1>
            <p>This article does not exist or could not be loaded.</p>
          </div>
        </header>

        <Link href="/admin/articles" className="tp-btn">
          Back to articles
        </Link>
      </>
    );
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ARTICLES / EDIT POST</p>
          <h1>Edit article</h1>
          <p>Update your article and save your changes.</p>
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
              value={title}
              onChange={(e) => {
                const value = e.target.value;
                setTitle(value);

                if (!slugEdited) {
                  setSlug(generateSlug(value));
                }
              }}
              placeholder="Article title"
            />
          </div>

          <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>URL Slug</label>
            <input
              style={inputStyle}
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Article description..."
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
              <label style={labelStyle}>Status</label>
              <select
                style={inputStyle}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as ArticleStatus)
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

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
              {saving ? "Saving..." : "Save as Draft"}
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
          </section>
        </aside>
      </div>

      <div style={{ marginTop: "22px" }}>
        <Link href="/admin/articles" className="tp-btn">
          ← Back to articles
        </Link>
      </div>
    </>
  );
}