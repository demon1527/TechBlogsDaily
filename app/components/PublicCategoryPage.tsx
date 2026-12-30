"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import BackButton from "./BackButton";
import PostCard from "./PostCard";
import { articleToPost } from "../lib/article-post";

import {
  getPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

import {
  categories,
  type Post,
} from "../lib/posts";

export default function PublicCategoryPage({
  categoryName,
  categorySlug,
}: {
  categoryName: string;
  categorySlug: string;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadArticles() {
      try {
        const articles = await getPublishedArticles();

        const matchingArticles = articles
          .filter(
            (article) =>
              article.category.trim().toLowerCase() ===
              categoryName.trim().toLowerCase()
          )
          .map(articleToPost);

        setPosts(matchingArticles);
      } catch (err) {
        console.error("Failed to load category articles:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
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
                ? `${posts.length} ${posts.length === 1 ? "story" : "stories"} in this topic.`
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
            {posts.map((post, i) => (
              <PostCard post={post} index={i} key={post.slug} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Nothing here yet. Browse the other topics instead.</p>

            <div className="category-list">
              {categories
                .filter((category) => category.slug !== categorySlug)
                .map((category) => (
                  <Link
                    href={`/category/${category.slug}`}
                    key={category.slug}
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