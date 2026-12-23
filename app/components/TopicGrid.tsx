"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  subscribeToCategories,
  type Category,
} from "../lib/firebase/categories";

import { getPublishedArticles } from "../lib/firebase/articles";

export default function TopicGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articleCounts, setArticleCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToCategories(
      (data) => {
        if (!active) return;

        setCategories(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        if (!active) return;

        setError(err.message);
        setLoading(false);
      },
    );

    getPublishedArticles()
      .then((articles) => {
        if (!active) return;

        const counts: Record<string, number> = {};

        articles.forEach((article) => {
          const category = article.category.trim().toLowerCase();
          counts[category] = (counts[category] ?? 0) + 1;
        });

        setArticleCounts(counts);
      })
      .catch((err) => {
        console.error("Article category counts failed:", err);
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (loading) {
    return <p>Loading topics...</p>;
  }

  if (error) {
    return <p role="alert">Unable to load topics: {error}</p>;
  }

  if (categories.length === 0) {
    return <p>No topics available yet.</p>;
  }

  return (
    <div className="topic-grid">
      {categories.map((category) => {
        const count =
          articleCounts[category.name.trim().toLowerCase()] ?? 0;

        return (
          <Link
            href={`/category/${category.slug}`}
            className="topic-card"
            key={category.id}
          >
            <span className="topic-name">{category.name}</span>

            <span className="topic-count">
              {count === 0
                ? "Coming soon"
                : `${count} ${count === 1 ? "story" : "stories"}`}
            </span>

            <span className="topic-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        );
      })}
    </div>
  );
}