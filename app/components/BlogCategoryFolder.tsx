"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  subscribeToCategories,
  type Category,
} from "../lib/firebase/categories";

import {
  subscribeToPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

export default function BlogCategoryFolder({
  slug,
}: {
  slug: string;
}) {
  const [category, setCategory] = useState<Category | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let categoriesLoaded = false;
    let articlesLoaded = false;

    const unsubscribeCategories = subscribeToCategories(
      (data) => {
        const found = data.find((item) => item.slug === slug);
        setCategory(found ?? null);
        categoriesLoaded = true;

        if (articlesLoaded) setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(true);
        setLoading(false);
      },
    );

    const unsubscribeArticles = subscribeToPublishedArticles(
      (data) => {
        setArticles(data);
        articlesLoaded = true;

        if (categoriesLoaded) setLoading(false);
      },
      (err) => {
        console.error(err);
        setError(true);
        setLoading(false);
      },
    );

    return () => {
      unsubscribeCategories();
      unsubscribeArticles();
    };
  }, [slug]);

  const categoryArticles = articles.filter(
    (article) =>
      article.category.toLowerCase() ===
      (category?.name ?? "").toLowerCase(),
  );

  return (
    <main className="blog-category-page">

      <Link href="/blog" className="blog-category-back">
        &#8592; All Blogs
      </Link>

      {loading ? (
        <p>Loading category...</p>
      ) : error ? (
        <p>Unable to load this category.</p>
      ) : !category ? (
        <div>
          <h1>Category not found</h1>
          <Link href="/blog">Return to Blogs</Link>
        </div>
      ) : (
        <>
          <header className="blog-category-heading">
            <span className="home-section-label">
              TECHBLOGSDAILY TOPIC
            </span>

            <h1>{category.name}</h1>

            <p>
              {categoryArticles.length} published{" "}
              {categoryArticles.length === 1 ? "article" : "articles"}
            </p>
          </header>

          {categoryArticles.length === 0 ? (
            <p>No articles have been published in this category yet.</p>
          ) : (
            <div className="home-articles-grid">
              {categoryArticles.map((article) => (
                <article
                  className="home-article-card"
                  key={article.id}
                >
                  <Link
                    href={`/blog/${article.slug}`}
                    className="home-article-link"
                  >
                    <div className="home-article-image">
                      {article.imageUrl ? (
                        <img
                          src={article.imageUrl}
                          alt={article.title}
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
                      <div className="home-article-meta"><span>{article.author || "TechBlogsDaily Editorial"} · {article.publishedAt?.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) ?? "Recently published"}</span></div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </>
      )}

    </main>
  );
}