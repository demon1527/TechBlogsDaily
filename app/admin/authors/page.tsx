"use client";

import { useEffect, useState } from "react";
import {
  addAuthor,
  deleteAuthor,
  subscribeToAuthors,
  updateAuthor,
  type Author,
} from "../../lib/firebase/authors";
import { toSlug } from "../../lib/slug";

const EMPTY_FORM = {
  name: "",
  bio: "",
  avatarUrl: "",
  websiteUrl: "",
};

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAuthors(
      (items) => {
        setAuthors(items);
        setLoading(false);
      },
      (err) => {
        console.error("Authors failed to load:", err);
        setError("Unable to load author profiles.");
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

  function startEditing(author: Author) {
    setEditingId(author.id);
    setForm({
      name: author.name,
      bio: author.bio,
      avatarUrl: author.avatarUrl,
      websiteUrl: author.websiteUrl,
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await updateAuthor(editingId, form);
        setSuccess("Author profile updated.");
      } else {
        await addAuthor(form);
        setSuccess("Author profile created.");
      }

      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error("Author save failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to save author profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(author: Author) {
    const confirmed = window.confirm(
      "Delete the author profile for " + author.name + "?",
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteAuthor(author.id, author.name);
      if (editingId === author.id) resetForm();
    } catch (err) {
      console.error("Author deletion failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete author profile.",
      );
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">EDITORIAL TEAM</p>
          <h1>Authors</h1>
          <p>Create and maintain author profiles for your publication.</p>
        </div>
      </header>

      <div className="tp-author-layout">
        <section className="tp-admin-card tp-author-form-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">
                {editingId ? "EDIT PROFILE" : "NEW PROFILE"}
              </p>
              <h2>{editingId ? "Update Author" : "Add Author"}</h2>
            </div>
            {editingId && (
              <button type="button" className="tp-admin-view" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="tp-author-form">
            <label>
              Author name
              <input
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Alex Morgan"
                maxLength={120}
                required
              />
            </label>

            <div className="tp-author-slug">
              Profile slug: <strong>{toSlug(form.name) || "author-name"}</strong>
            </div>

            <label>
              Short biography
              <textarea
                value={form.bio}
                onChange={(event) => updateField("bio", event.target.value)}
                placeholder="Write a short author biography..."
                maxLength={1000}
                rows={4}
              />
            </label>

            <label>
              Avatar image URL (HTTPS)
              <input
                type="url"
                value={form.avatarUrl}
                onChange={(event) => updateField("avatarUrl", event.target.value)}
                placeholder="https://example.com/avatar.jpg"
              />
            </label>

            <label>
              Website URL (HTTPS)
              <input
                type="url"
                value={form.websiteUrl}
                onChange={(event) => updateField("websiteUrl", event.target.value)}
                placeholder="https://example.com"
              />
            </label>

            {error && <p className="tp-admin-error" role="alert">{error}</p>}
            {success && <p className="tp-admin-success" role="status">{success}</p>}

            <button type="submit" className="tp-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Author"}
            </button>
          </form>
        </section>

        <section className="tp-admin-card tp-author-list-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">PEOPLE</p>
              <h2>Author Profiles ({authors.length})</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading authors...</p>
          ) : authors.length === 0 ? (
            <p>No author profiles yet. Add your first author.</p>
          ) : (
            <div className="tp-author-list">
              {authors.map((author) => (
                <article className="tp-author-item" key={author.id}>
                  {author.avatarUrl ? (
                    <img src={author.avatarUrl} alt="" loading="lazy" />
                  ) : (
                    <div className="tp-author-avatar" aria-hidden="true">
                      {author.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="tp-author-info">
                    <strong>{author.name}</strong>
                    <small>/{author.slug}</small>
                    {author.bio && <p>{author.bio}</p>}
                    {author.websiteUrl && (
                      <a href={author.websiteUrl} target="_blank" rel="noreferrer">
                        Visit website ↗
                      </a>
                    )}
                  </div>

                  <div className="tp-article-actions">
                    <button
                      type="button"
                      className="tp-admin-view"
                      onClick={() => startEditing(author)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="tp-admin-delete"
                      onClick={() => handleDelete(author)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="tp-admin-footnote">
        Author names are available as suggestions in the article editor. Existing
        articles continue to store their author display name.
      </p>
    </>
  );
}
