"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  deleteArticle,
  getAdminArticleCounts,
  getAdminArticlesPage,
  type AdminArticleCursor,
  type AdminArticlePage,
  type ArticleStatus,
} from "../../lib/firebase/articles";
import {
  dateCaption,
  mapAdminArticle,
  STATUS_LABEL,
  type AdminArticle,
} from "../../lib/admin-data";

type Filter = "all" | ArticleStatus;

const PAGE_SIZE = 20;

export default function AdminArticlesPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [pageData, setPageData] = useState<AdminArticlePage | null>(null);
  const [counts, setCounts] = useState({
    total: 0,
    published: 0,
    draft: 0,
    scheduled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [cursor, setCursor] = useState<{
    after?: AdminArticleCursor;
    before?: AdminArticleCursor;
  }>({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<AdminArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getAdminArticleCounts()
      .then((result) => {
        if (active) setCounts(result);
      })
      .catch((err) => {
        console.error("Article counts failed to load:", err);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getAdminArticlesPage({
      pageSize: PAGE_SIZE,
      status: filter === "all" ? undefined : filter,
      after: cursor.after,
      before: cursor.before,
    })
      .then((result) => {
        if (active) setPageData(result);
      })
      .catch((err) => {
        console.error("Admin article page failed to load:", err);
        if (active) setError("Unable to load articles. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    filter,
    cursor.after?.updatedAt,
    cursor.after?.id,
    cursor.before?.updatedAt,
    cursor.before?.id,
    refreshKey,
  ]);

  const visibleArticles = useMemo(() => {
    const articles = pageData?.articles.map(mapAdminArticle) ?? [];
    const term = search.trim().toLowerCase();

    if (!term) return articles;

    return articles.filter((article) =>
      [article.title, article.category, article.author, article.status]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [pageData, search]);

  function changeFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    setCurrentPage(1);
    setCursor({});
    setSearch("");
  }

  function goToPreviousPage() {
    if (currentPage <= 1) return;

    if (currentPage === 2 || !pageData?.firstCursor) {
      setCursor({});
    } else {
      setCursor({ before: pageData.firstCursor });
    }

    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function goToNextPage() {
    if (!pageData?.hasNext || !pageData.lastCursor) return;

    setCursor({ after: pageData.lastCursor });
    setCurrentPage((page) => page + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);
    setActionError("");

    try {
      await deleteArticle(pendingDelete.id, pendingDelete.title);
      setPendingDelete(null);
      setCurrentPage(1);
      setCursor({});
      setSearch("");
      setRefreshKey((value) => value + 1);
    } catch (err) {
      console.error("Article deletion failed:", err);
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to delete this article.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All Articles", count: counts.total },
    { id: "published", label: "Published", count: counts.published },
    { id: "draft", label: "Drafts", count: counts.draft },
    { id: "scheduled", label: "Scheduled", count: counts.scheduled },
  ];

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Articles</h1>
          <p>Create, edit, schedule and manage your publication's articles.</p>
        </div>

        <Link href="/admin/articles/new" className="tp-btn">
          + New Article
        </Link>
      </header>

      <section className="tp-admin-card tp-admin-recent">
        <div className="tp-article-filters">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? "active" : ""}
              onClick={() => changeFilter(item.id)}
            >
              {item.label}
              <span>{item.count}</span>
            </button>
          ))}
        </div>

        <label className="tp-article-search">
          <span>Search this page</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, category or author..."
          />
        </label>

        {error && (
          <p role="alert" className="tp-admin-error">
            {error}
          </p>
        )}
        {actionError && (
          <p role="alert" className="tp-admin-error">
            {actionError}
          </p>
        )}

        {loading ? (
          <p>Loading articles...</p>
        ) : error ? null : visibleArticles.length === 0 ? (
          <p>
            {search
              ? "No articles on this page match your search."
              : "No articles found in this view."}
          </p>
        ) : (
          <div className="tp-admin-table-wrap">
            <table className="tp-admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {visibleArticles.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <strong>{article.title}</strong>
                    </td>
                    <td>{article.category}</td>
                    <td>{article.author || "—"}</td>
                    <td>
                      <span className={`tp-status-pill ${article.status}`}>
                        {STATUS_LABEL[article.status]}
                      </span>
                    </td>
                    <td>{dateCaption(article)}</td>
                    <td>
                      <div className="tp-article-actions">
                        <Link
                          href={`/admin/articles/edit?id=${encodeURIComponent(article.id)}`}
                          className="tp-admin-view"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="tp-admin-delete"
                          onClick={() => {
                            setPendingDelete(article);
                            setActionError("");
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="tp-admin-pagination">
          <button
            type="button"
            onClick={goToPreviousPage}
            disabled={loading || currentPage <= 1}
          >
            ← Previous
          </button>
          <span>Page {currentPage}</span>
          <button
            type="button"
            onClick={goToNextPage}
            disabled={loading || !pageData?.hasNext}
          >
            Next →
          </button>
        </div>
      </section>

      {pendingDelete && (
        <div
          className="tp-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setPendingDelete(null);
              setActionError("");
            }
          }}
        >
          <section
            className="tp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <p className="tp-admin-eyebrow">DELETE ARTICLE</p>
            <h2 id="delete-title">Are you sure?</h2>
            <p>
              <strong>{pendingDelete.title}</strong> will be permanently
              deleted from Firestore and removed from the public website.
              This action cannot be undone.
            </p>

            {actionError && <p role="alert">{actionError}</p>}

            <div className="tp-modal-actions">
              <button
                type="button"
                onClick={() => {
                  setPendingDelete(null);
                  setActionError("");
                }}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="danger"
              >
                {deleting ? "Deleting..." : "Delete Article"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
