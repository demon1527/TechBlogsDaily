"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getPublishedArticles,
  type Article,
} from "../lib/firebase/articles";
import type { Post } from "../lib/posts";
import { articleToPost } from "../lib/article-post";
import PostCard from "./PostCard";

export default function HomeLatestSection() {
  const [articles, setArticles] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await getPublishedArticles();

        const latest = data
          .sort(
            (a, b) =>
              (b.publishedAt?.getTime() ?? b.createdAt?.getTime() ?? 0) -
              (a.publishedAt?.getTime() ?? a.createdAt?.getTime() ?? 0),
          )
          .slice(0, 6)
          .map(articleToPost);

        setArticles(latest);
      } catch (err) {
        console.error("Failed to load homepage articles:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  return (
    <section className="latest-section" id="latest">
      <div className="section-heading">
        <div>
          <span className="section-label">WHAT'S HAPPENING</span>
          <h2>
            The latest <span>blogs.</span>
          </h2>
        </div>

        <Link href="/blog" className="latest-indicator">
          <span className="live-dot" /> ALL STORIES &#8599;
        </Link>
      </div>

      {loading ? (
        <p>Loading latest stories...</p>
      ) : error ? (
        <p>Unable to load articles. Please try again later.</p>
      ) : articles.length > 0 ? (
        <div className="latest-grid">
          {articles.map((post, i) => (
            <PostCard post={post} index={i} key={post.slug} />
          ))}
        </div>
      ) : (
        <p>No published articles yet. Check back soon.</p>
      )}
    </section>
  );
}