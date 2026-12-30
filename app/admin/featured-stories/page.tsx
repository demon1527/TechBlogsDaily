"use client";

import { useEffect, useState } from "react";

import {
  subscribeToPublishedArticles,
  setArticleFeatured,
  type Article,
} from "../../lib/firebase/articles";

export default function AdminSection() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToPublishedArticles(
      (firebaseArticles) => {
        const publishedArticles = firebaseArticles
          .filter((article) => article.status === "published")
          .sort(
            (a, b) =>
              (b.publishedAt?.getTime() ?? b.createdAt?.getTime() ?? 0) -
              (a.publishedAt?.getTime() ?? a.createdAt?.getTime() ?? 0),
          );

        setArticles(publishedArticles);
        setLoading(false);
        setError(null);
      },
      (firebaseError) => {
        console.error("Featured stories error:", firebaseError);
        setError(firebaseError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  async function toggleFeatured(article: Article) {
    if (updatingIds.includes(article.id)) return;

    setUpdatingIds((current) => [...current, article.id]);
    setActionError(null);

    try {
      await setArticleFeatured(article.id, !article.featured);
    } catch (err) {
      console.error("Featured story update failed:", err);

      setActionError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the article.",
      );
    } finally {
      setUpdatingIds((current) =>
        current.filter((id) => id !== article.id),
      );
    }
  }

  const featuredCount = articles.filter(
    (article) => article.featured,
  ).length;

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ADMIN STUDIO</p>
          <h1>Featured stories</h1>
          <p>
            Choose the stories you want to highlight across
            TechBlogsDaily.
          </p>
        </div>
      </header>

      <section className="tp-admin-card tp-admin-recent">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "24px",
          }}
        >
          <div>
            <h2>Story selection</h2>
            <p>
              Manage which published articles appear in your
              featured section.
            </p>
          </div>

          <div
            style={{
              padding: "12px 18px",
              borderRadius: "10px",
              background: "rgba(255, 204, 0, 0.10)",
              border: "1px solid rgba(255, 204, 0, 0.25)",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                opacity: 0.7,
                display: "block",
                marginBottom: "4px",
              }}
            >
              FEATURED STORIES
            </span>

            <strong style={{ fontSize: "22px" }}>
              {featuredCount}
            </strong>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: "16px",
              marginBottom: "20px",
              borderRadius: "8px",
              background: "rgba(255, 70, 70, 0.08)",
              color: "#ff7777",
            }}
          >
            Failed to load articles: {error}
          </div>
        )}

        {actionError && (
          <div
            style={{
              padding: "16px",
              marginBottom: "20px",
              borderRadius: "8px",
              background: "rgba(255, 70, 70, 0.08)",
              color: "#ff7777",
            }}
          >
            {actionError}
          </div>
        )}

        {loading ? (
          <p>Loading published articles...</p>
        ) : error ? null : articles.length === 0 ? (
          <p>
            No published articles found. Publish an article first
            to feature it here.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {articles.map((article) => {
              const isUpdating = updatingIds.includes(article.id);

              return (
                <article
                  key={article.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "20px",
                    flexWrap: "wrap",
                    padding: "18px",
                    borderRadius: "10px",
                    border: article.featured
                      ? "1px solid rgba(255, 204, 0, 0.4)"
                      : "1px solid rgba(255, 255, 255, 0.09)",
                    background: article.featured
                      ? "rgba(255, 204, 0, 0.045)"
                      : "rgba(255, 255, 255, 0.02)",
                  }}
                >
                  <div style={{ flex: "1", minWidth: "200px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                        marginBottom: "8px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          opacity: 0.65,
                        }}
                      >
                        {article.category.toUpperCase()}
                      </span>

                      {article.featured && (
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 700,
                            color: "#ffcc00",
                            padding: "4px 8px",
                            borderRadius: "5px",
                            background: "rgba(255, 204, 0, 0.12)",
                          }}
                        >
                          FEATURED
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        fontSize: "16px",
                        margin: "0 0 6px",
                      }}
                    >
                      {article.title}
                    </h3>

                    <p
                      style={{
                        fontSize: "12px",
                        opacity: 0.6,
                        margin: 0,
                      }}
                    >
                      {article.author || "Unknown author"}
                      {" · "}
                      {article.publishedAt
                        ? article.publishedAt.toLocaleDateString()
                        : "Publication date unavailable"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFeatured(article)}
                    disabled={isUpdating}
                    aria-pressed={article.featured}
                    style={{
                      padding: "10px 18px",
                      minWidth: "130px",
                      borderRadius: "7px",
                      border: article.featured
  ? "1px solid #ff7777"
  : "1px solid #ffcc00",
background: article.featured
  ? "rgba(255, 70, 70, 0.10)"
  : "#ffcc00",
color: article.featured ? "#ff7777" : "#111",
                      fontWeight: 700,
                      fontSize: "12px",
                      cursor: isUpdating ? "wait" : "pointer",
                      opacity: isUpdating ? 0.6 : 1,
                    }}
                  >
                    {isUpdating
  ? "Updating..."
  : article.featured
    ? "Remove from Featured"
    : "+ Feature Story"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}