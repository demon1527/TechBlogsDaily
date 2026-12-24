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

export default function BlogFolders() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let categoriesLoaded = false;
    let articlesLoaded = false;

    const updateLoading = () => {
      if (categoriesLoaded && articlesLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeCategories = subscribeToCategories(
      (data) => {
        setCategories(data);
        categoriesLoaded = true;
        updateLoading();
      },
      (err) => {
        console.error("Category loading failed:", err);
        setError(true);
        setLoading(false);
      },
    );

    const unsubscribeArticles = subscribeToPublishedArticles(
      (data) => {
        setArticles(data);
        articlesLoaded = true;
        updateLoading();
      },
      (err) => {
        console.error("Article loading failed:", err);
        setError(true);
        setLoading(false);
      },
    );

    return () => {
      unsubscribeCategories();
      unsubscribeArticles();
    };
  }, []);

  return (
    <main className="blog-folders-page">

      <header className="blog-folders-heading">
        <span className="home-section-label">
          EXPLORE TECHBLOGSDAILY
        </span>

        <h1>All Blogs</h1>

        <p>
          Explore articles organized by their topics.
        </p>
      </header>

      {loading ? (
        <p className="home-articles-message">
          Loading topics...
        </p>
      ) : error ? (
        <p className="home-articles-message">
          Unable to load topics. Please try again.
        </p>
      ) : categories.length === 0 ? (
        <p className="home-articles-message">
          No categories have been created yet.
        </p>
      ) : (
        <div className="blog-folder-grid">
          {categories.map((category) => {
            const count = articles.filter(
              (article) =>
                article.category.toLowerCase() ===
                category.name.toLowerCase(),
            ).length;

            return (
              <Link
                href={`/category/${category.slug}`}
                className="blog-folder-card"
                key={category.id}
              >
                <div className="blog-folder-icon">
                  <span>📁</span>
                </div>

                <div className="blog-folder-info">
                  <h2>{category.name}</h2>
                  <p>
                    {count} {count === 1 ? "Article" : "Articles"}
                  </p>
                </div>

                <span className="blog-folder-arrow">
                  &#8599;
                </span>
              </Link>
            );
          })}
        </div>
      )}

    </main>
  );
}