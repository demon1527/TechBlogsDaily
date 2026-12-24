"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Category } from "../lib/firebase/categories";

export default function TopicChips() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void import("../lib/firebase/categories").then(({ subscribeToCategories }) => {
      if (!active) return;
      unsubscribe = subscribeToCategories(
        (items) => { if (active) setCategories(items); },
        (error) => console.error("About page topics failed to load:", error),
      );
    }).catch((error) => console.error("Failed to initialize about page topics:", error));
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (categories.length === 0) return <p>Topics are being updated.</p>;

  return (
    <div className="topic-chips">
      {categories.map((category) => (
        <Link href={"/category/" + category.slug} key={category.id}>{category.name}</Link>
      ))}
    </div>
  );
}
