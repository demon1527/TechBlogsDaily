"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicCategoryPage from "./PublicCategoryPage";
import type { Category } from "../lib/firebase/categories";

export default function PublicCategoryRoute({ slug }: { slug: string }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
        },
        (loadError) => {
          if (!active) return;
          console.error("Category route failed to load:", loadError);
          setError(true);
          setLoading(false);
        },
      );
    }).catch((loadError) => {
      console.error("Failed to initialize category route:", loadError);
      if (active) {
        setError(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (loading) return <main className="page-hero"><p>Loading topic...</p></main>;
  if (error) return (
    <main className="page-hero">
      <h1>Topics unavailable</h1>
      <p>We could not load topics right now. Please try again later.</p>
      <Link href="/categories" className="back-link">Browse all topics</Link>
    </main>
  );

  const category = categories.find((item) => item.slug === slug);
  if (!category) return (
    <main className="page-hero">
      <span className="section-label">404 / TOPIC</span>
      <h1>Topic not found.</h1>
      <p>This topic may have been renamed or removed.</p>
      <Link href="/categories" className="back-link">Browse all topics</Link>
    </main>
  );

  return (
    <PublicCategoryPage
      categoryName={category.name}
      categorySlug={category.slug}
      availableCategories={categories}
    />
  );
}
