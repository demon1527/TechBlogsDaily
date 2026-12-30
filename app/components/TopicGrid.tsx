"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Category } from "../lib/firebase/categories";

export default function TopicGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articleCounts, setArticleCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void import("../lib/firebase/categories").then(({ subscribeToCategories }) => {
      if (!active) return;
      unsubscribe = subscribeToCategories(
        (data) => {
          if (!active) return;
          setCategories(data);
          setLoading(false);
          setError(null);

          void import("../lib/firebase/articles")
            .then(({ getPublishedArticleCountsByCategory }) =>
              getPublishedArticleCountsByCategory(data.map((item) => item.name)))
            .then((counts) => {
              if (active) setArticleCounts(counts);
            })
            .catch((err) => console.error("Article category counts failed:", err));
        },
        (err) => {
          if (!active) return;
          setError(err.message);
          setLoading(false);
        },
      );
    }).catch((err) => {
      console.error("Failed to initialize topics:", err);
      if (active) {
        setError("Unable to load topics right now.");
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (loading) return <p>Loading topics...</p>;
  if (error) return <p role="alert">Unable to load topics: {error}</p>;
  if (categories.length === 0) return <p>No topics available yet.</p>;

  return (
    <div className="topic-grid">
      {categories.map((category) => {
        const count = articleCounts[category.name.trim().toLowerCase()] ?? 0;
        return (
          <Link href={`/category/${category.slug}`} className="topic-card" key={category.id}>
            <span className="topic-name">{category.name}</span>
            <span className="topic-count">
              {count === 0 ? "Coming soon" : `${count} ${count === 1 ? "story" : "stories"}`}
            </span>
            <span className="topic-arrow" aria-hidden="true">→</span>
          </Link>
        );
      })}
    </div>
  );
}
