"use client";

import { useEffect, useState } from "react";
import {
  addMediaItem,
  deleteMediaItem,
  subscribeToMediaItems,
  type MediaItem,
} from "../../lib/firebase/media";

const EMPTY_FORM = {
  title: "",
  url: "",
  altText: "",
};

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToMediaItems(
      (media) => {
        setItems(media);
        setLoading(false);
      },
      (err) => {
        console.error("Media library failed to load:", err);
        setError("Unable to load the media library.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  function updateField(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await addMediaItem(form);
      setForm(EMPTY_FORM);
      setSuccess("Image reference added to the media library.");
    } catch (err) {
      console.error("Media item save failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to save media item.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function copyUrl(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError("Clipboard access was blocked by your browser.");
    }
  }

  async function removeItem(item: MediaItem) {
    if (!window.confirm("Delete " + item.title + " from the media library?")) {
      return;
    }

    setError("");

    try {
      await deleteMediaItem(item.id, item.title);
    } catch (err) {
      console.error("Media item deletion failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete media item.",
      );
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ASSETS</p>
          <h1>Media Library</h1>
          <p>Save and reuse image URLs in your article editor.</p>
        </div>
      </header>

      <div className="tp-media-layout">
        <section className="tp-admin-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">ADD ASSET</p>
              <h2>Save an Image</h2>
            </div>
          </div>

          <form className="tp-author-form" onSubmit={handleSubmit}>
            <label>
              Image title
              <input
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                maxLength={120}
                placeholder="e.g. AI research lab"
                required
              />
            </label>

            <label>
              HTTPS image URL
              <input
                type="url"
                value={form.url}
                onChange={(event) => updateField("url", event.target.value)}
                placeholder="https://example.com/image.jpg"
                required
              />
            </label>

            <label>
              Alternative text
              <input
                value={form.altText}
                onChange={(event) => updateField("altText", event.target.value)}
                maxLength={200}
                placeholder="Describe the image for accessibility"
              />
            </label>

            {error && <p className="tp-admin-error" role="alert">{error}</p>}
            {success && <p className="tp-admin-success" role="status">{success}</p>}

            <button type="submit" className="tp-btn" disabled={saving}>
              {saving ? "Saving..." : "Add to Library"}
            </button>
          </form>

          <p className="tp-admin-note" style={{ marginTop: "18px" }}>
            This is a URL-based media library, not a file uploader. Host the
            image on an HTTPS image service first, then save its URL here.
          </p>
        </section>

        <section className="tp-admin-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">SAVED ASSETS</p>
              <h2>Recent Images ({items.length})</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading media...</p>
          ) : items.length === 0 ? (
            <p>No media assets saved yet.</p>
          ) : (
            <div className="tp-media-grid">
              {items.map((item) => (
                <article className="tp-media-item" key={item.id}>
                  <img src={item.url} alt={item.altText} loading="lazy" />
                  <div className="tp-media-item-copy">
                    <strong>{item.title}</strong>
                    <small title={item.url}>{item.url}</small>
                    <div className="tp-article-actions">
                      <button
                        type="button"
                        className="tp-admin-view"
                        onClick={() => copyUrl(item)}
                      >
                        {copiedId === item.id ? "Copied" : "Copy URL"}
                      </button>
                      <button
                        type="button"
                        className="tp-admin-delete"
                        onClick={() => removeItem(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="tp-admin-footnote">
            Showing the 100 most recently saved image references.
          </p>
        </section>
      </div>
    </>
  );
}
