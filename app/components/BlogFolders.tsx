"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Category } from "../lib/firebase/categories";

export default function BlogFolders() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let countRequest = 0;

    void import("../lib/firebase/categories")
      .then(({ subscribeToCategories }) => {
        if (!active) return;

        unsubscribe = subscribeToCategories(
          (items) => {
            if (!active) return;
            setCategories(items);
            setLoading(false);
            setError(false);

            const requestId = ++countRequest;
            if (items.length === 0) {
              setCounts({});
              return;
            }

            void import("../lib/firebase/articles")
              .then(({ getPublishedArticleCountsByCategory }) =>
                getPublishedArticleCountsByCategory(items.map((item) => item.name)),
              )
              .then((nextCounts) => {
                if (active && requestId === countRequest) {
                  setCounts(nextCounts);
                }
              })
              .catch((loadError) => {
                console.error("Topic article counts unavailable:", loadError);
              });
          },
          (loadError) => {
            if (!active) return;
            console.error("Topic folders unavailable:", loadError);
            setError(true);
            setLoading(false);
          },
        );
      })
      .catch((loadError) => {
        if (!active) return;
        console.error("Failed to initialize topic folders:", loadError);
        setError(true);
        setLoading(false);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <section className="hadi-folder-section" aria-labelledby="hadi-folder-title">
      <div className="hadi-folder-heading">
        <div>
          <span className="home-section-label">FIND YOUR NEXT READ</span>
          <h2 id="hadi-folder-title">Explore by topic</h2>
          <p>Browse the latest stories through the subjects you care about.</p>
        </div>
        <Link href="/categories" className="hadi-folder-all-link">
          All topics <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {loading ? (
        <p className="hadi-folder-message" role="status">Loading topics…</p>
      ) : error ? (
        <p className="hadi-folder-message" role="status">
          Topics are temporarily unavailable. You can still browse all articles below.
        </p>
      ) : categories.length === 0 ? (
        <p className="hadi-folder-message">Topics will appear here as they are added.</p>
      ) : (
        <div className="hadi-folder-grid">
          {categories.map((category) => {
            const count = counts[category.name.trim().toLowerCase()];
            return (
              <Link
                href={`/category/${category.slug}`}
                className="hadi-folder-card"
                key={category.id}
              >
                <span className="hadi-folder-icon" aria-hidden="true">▰</span>
                <span className="hadi-folder-copy">
                  <strong>{category.name}</strong>
                  <small>
                    {typeof count === "number"
                      ? `${count} ${count === 1 ? "published story" : "published stories"}`
                      : "Explore stories"}
                  </small>
                </span>
                <span className="hadi-folder-arrow" aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
