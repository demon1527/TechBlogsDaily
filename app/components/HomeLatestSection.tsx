"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

import { categories } from "../lib/posts";
import AdSlot from "./AdSlot";

function getReadTime(content: string) {
  const words = content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return `${Math.max(1, Math.ceil(words.length / 200))} min read`;
}

function formatDate(date: Date | null) {
  if (!date || isNaN(date.getTime())) {
    return "Recently published";
  }

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ArticleCard({
  article,
  size = "normal",
}: {
  article: Article;
  size?: "large" | "small" | "normal";
}) {
  const date = article.publishedAt ?? article.createdAt;

  return (
    <article className={`home-article-card ${size}`}>
      <Link
        href={`/blog/${article.slug}`}
        className="home-article-link"
      >
        <div className="home-article-image">
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              loading="lazy"
            />
          ) : (
            <div className="home-article-placeholder">
              TECHBLOGSDAILY
            </div>
          )}
        </div>

        <div className="home-article-content">
          <span className="home-article-category">
            {article.category}
          </span>

          <h2>{article.title}</h2>

          <p>{article.description}</p>

          <div className="home-article-meta">
            <span>{formatDate(date)}</span>
            <span>{getReadTime(article.content)}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function HomeLatestSection() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await getPublishedArticles();

        setArticles(data.slice(0, 8));
      } catch (err) {
        console.error("Failed to load homepage articles:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  const topArticles = articles.slice(0, 4);
  const remainingArticles = articles.slice(4, 8);

  return (
    <section className="home-latest">

      <div className="home-latest-heading">
        <div>
          <span className="home-section-label">
            TECHBLOGSDAILY
          </span>

          <h1>Latest Articles</h1>

          <p>
            Explore the latest stories from the world of technology.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="home-articles-message">
          Loading articles...
        </p>
      ) : error ? (
        <p className="home-articles-message">
          Unable to load articles.
        </p>
      ) : articles.length === 0 ? (
        <p className="home-articles-message">
          No published articles yet.
        </p>
      ) : (
        <>
          <div className="home-top-layout">

            {topArticles[0] && (
              <ArticleCard
                article={topArticles[0]}
                size="large"
              />
            )}

            {topArticles[1] && (
              <ArticleCard
                article={topArticles[1]}
                size="large"
              />
            )}

            {topArticles[2] && (
              <ArticleCard
                article={topArticles[2]}
                size="small"
              />
            )}

            {topArticles[3] && (
              <ArticleCard
                article={topArticles[3]}
                size="small"
              />
            )}

            <aside className="home-sidebar">

              <div className="home-sidebar-block">
                <AdSlot
                  name="home-sidebar"
                  height={280}
                />
              </div>

              <div className="home-sidebar-block">
                <h2>Explore Topics</h2>

                <div className="home-sidebar-categories">
                  {categories.map((category) => (
                    <Link
                      href={`/category/${category.slug}`}
                      key={category.slug}
                    >
                      <span>{category.name}</span>
                      <span>&#8594;</span>
                    </Link>
                  ))}
                </div>

                <Link
                  href="/categories"
                  className="home-sidebar-all"
                >
                  Browse All Categories &#8594;
                </Link>
              </div>

            </aside>
          </div>

          {remainingArticles.length > 0 && (
            <div className="home-remaining-grid">
              {remainingArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          )}

          <div className="home-show-more">
            <Link href="/blog">
              Show More Articles &#8594;
            </Link>
          </div>
        </>
      )}
    </section>
  );
}