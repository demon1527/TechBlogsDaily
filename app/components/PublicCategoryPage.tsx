"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import BackButton from "./BackButton";
import PostCard from "./PostCard";

import {
  getPublishedArticles,
  type Article,
} from "../lib/firebase/articles";
import type { Category } from "../lib/firebase/categories";
import type { Post } from "../lib/posts";

function getArticleStyle(category: string): Post["style"] {
  const value = category.toLowerCase();

  if (value.includes("artificial intelligence")) return "ai";
  if (value.includes("space")) return "space";

  return "engineering";
}

function toPost(article: Article): Post {
  const date =
    article.publishedAt ??
    article.createdAt ??
    article.updatedAt ??
    new Date();

  const words = article.content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    slug: article.slug,
    category: article.category,
    title: article.title,
    description: article.description,
    readTime: \`\${Math.max(1, Math.ceil(words.length / 200))} min read\`,
    date: date.toISOString().slice(0, 10),
    style: getArticleStyle(article.category),
    imageUrl: article.imageUrl,
    body: [],
  };
}

export default function PublicCategoryPage({
  categoryName,
  categorySlug,
  availableCategories,
}: {
  categoryName: string;
  categorySlug: string;
  availableCategories: Category[];
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      try {
        const articles = await getPublishedArticles();
        if (!active) return;

        const matchingArticles = articles
          .filter(
            (article) =>
              article.category.trim().toLowerCase() ===
              categoryName.trim().toLowerCase(),
          )
          .map(toPost);

        setPosts(matchingArticles);
      } catch (err) {
        console.error("Failed to load category articles:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    setLoading(true);
    setError(false);
    loadArticles();

    return () => {
      active = false;
    };
  }, [categoryName]);

  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">CATEGORY</span>
        <h1>{categoryName}</h1>
        <p>
          {loading
            ? "Loading stories..."
            : error
              ? "Unable to load stories."
              : posts.length > 0
                ? \`\${posts.length} \${posts.length === 1 ? "story" : "stories"} in this topic.\`
                : "No stories in this topic yet. Check back soon."}
        </p>
      </section>

      <section className="latest-section list-section">
        {loading ? (
          <p>Loading articles...</p>
        ) : error ? (
          <p>Unable to load articles. Please try again later.</p>
        ) : posts.length > 0 ? (
          <div className="latest-grid">
            {posts.map((post, index) => (
              <PostCard post={post} index={index} key={post.slug} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Nothing here yet. Browse the other topics instead.</p>
            <div className="category-list">
              {availableCategories
                .filter((category) => category.slug !== categorySlug)
                .map((category) => (
                  <Link
                    href={\`/category/\${category.slug}\`}
                    key={category.id}
                  >
                    {category.name} <span>&#8594;</span>
                  </Link>
                ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
