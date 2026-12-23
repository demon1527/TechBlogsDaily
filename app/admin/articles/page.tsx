"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  STATUS_LABEL,
  dateCaption,
  formatAdminDate,
  useAdminData,
  type AdminArticle,
  type ArticleStatus,
} from "../../lib/admin-data";
import {
  ArticleThumb,
  IconEye,
  IconPencil,
  IconPlus,
  IconSearch,
  IconTrash,
} from "../icons";

type Filter = "all" | ArticleStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All Posts" },
  { key: "published", label: "Published" },
  { key: "draft", label: "Drafts" },
  { key: "scheduled", label: "Scheduled" },
];

export default function AdminArticlesPage() {
  const { articles, deleteArticle } = useAdminData();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<AdminArticle | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const counts = useMemo(
    () => ({
      all: articles.length,
      published: articles.filter((a) => a.status === "published").length,
      draft: articles.filter((a) => a.status === "draft").length,
      scheduled: articles.filter((a) => a.status === "scheduled").length,
    }),
    [articles],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...articles]
      .filter((a) => filter === "all" || a.status === filter)
      .filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [articles, filter, search]);

  // Close the delete dialog with Escape and focus the safe button when it opens.
  useEffect(() => {
    if (!pendingDelete) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingDelete(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pendingDelete]);

  function confirmDelete() {
    if (pendingDelete) deleteArticle(pendingDelete.id);
    setPendingDelete(null);
  }

  return (
    <>
      <header className="tp-admin-heading tp-posts-heading">
        <div>
          <p className="tp-admin-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Articles</h1>
          <p>Create, edit and manage your articles.</p>
        </div>

        <Link href="/admin/articles/new" className="tp-post-new-button">
          <IconPlus size={18} /> New Post
        </Link>
      </header>

      <section className="tp-posts-workspace">
        <div className="tp-posts-top">
          <div className="tp-posts-filters" role="tablist" aria-label="Filter articles">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                className={filter === f.key ? "active" : ""}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
                <span>{counts[f.key]}</span>
              </button>
            ))}
          </div>

          <div className="tp-posts-search">
            <IconSearch size={16} />
            <input
              type="search"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search articles"
            />
          </div>
        </div>

        {visible.length > 0 && (
          <div className="tp-art-head" aria-hidden="true">
            <span>ARTICLE</span>
            <span>CATEGORY</span>
            <span>STATUS</span>
            <span>DATE</span>
            <span />
          </div>
        )}

        <ul className="tp-art-list">
          {visible.map((article) => (
            <li className="tp-art-row" key={article.id}>
              <Link href={`/admin/articles/${article.id}`} className="tp-art-main">
                <ArticleThumb style={article.style} />
                <span className="tp-post-title">
                  <strong>{article.title}</strong>
                  <small>{article.excerpt}</small>
                </span>
              </Link>

              <div className="tp-art-meta">
                <span className="tp-post-category">{article.category}</span>

                <span className={`tp-status-pill ${article.status}`}>
                  <i aria-hidden="true" />
                  {STATUS_LABEL[article.status]}
                </span>

                <span className="tp-art-date">
                  <small>{dateCaption(article.status)}</small>
                  {formatAdminDate(article.date)}
                </span>
              </div>

              <div className="tp-art-actions">
                {article.status === "published" && (
                  <Link
                    href={`/blog/${article.slug}`}
                    target="_blank"
                    className="tp-icon-btn"
                    aria-label={`View ${article.title} on the website`}
                    title="View on website"
                  >
                    <IconEye size={16} />
                  </Link>
                )}
                <Link
                  href={`/admin/articles/${article.id}`}
                  className="tp-icon-btn"
                  aria-label={`Edit ${article.title}`}
                  title="Edit"
                >
                  <IconPencil size={16} />
                </Link>
                <button
                  type="button"
                  className="tp-icon-btn danger"
                  aria-label={`Delete ${article.title}`}
                  title="Delete"
                  onClick={() => setPendingDelete(article)}
                >
                  <IconTrash size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>

        {visible.length === 0 && (
          <div className="tp-posts-empty">
            <h3>{articles.length === 0 ? "No articles yet" : "No articles found"}</h3>
            <p>
              {articles.length === 0
                ? "Create your first post to get started."
                : "Try another search or filter."}
            </p>
          </div>
        )}

        <div className="tp-posts-footer">
          Showing {visible.length} of {articles.length} articles
        </div>
      </section>

      {pendingDelete && (
        <div className="tp-modal-backdrop" onClick={() => setPendingDelete(null)}>
          <div
            className="tp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-title">Delete this article?</h2>
            <p>
              <strong>{pendingDelete.title}</strong> will be removed from the sample
              data. This cannot be undone.
            </p>
            <div className="tp-modal-actions">
              <button
                type="button"
                className="tp-btn"
                ref={cancelRef}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button type="button" className="tp-btn danger" onClick={confirmDelete}>
                Delete article
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
