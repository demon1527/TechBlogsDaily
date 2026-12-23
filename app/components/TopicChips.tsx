"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  subscribeToCategories,
  type Category,
} from "../lib/firebase/categories";

export default function TopicChips() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    return subscribeToCategories(
      setCategories,
      (error) => console.error("About page topics failed to load:", error),
    );
  }, []);

  if (categories.length === 0) {
    return <p>Topics are being updated.</p>;
  }

  return (
    <div className="topic-chips">
      {categories.map((category) => (
        <Link href={"/category/" + category.slug} key={category.id}>
          {category.name}
        </Link>
      ))}
    </div>
  );
}
