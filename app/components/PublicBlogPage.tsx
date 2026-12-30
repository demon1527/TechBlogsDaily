"use client";

import { useEffect, useState } from "react";

import BackButton from "./BackButton";
import PostCard from "./PostCard";
import AdSlot from "./AdSlot";
import Pagination from "./Pagination";

import {
  getPublishedArticles,
} from "../lib/firebase/articles";

import type { Post } from "../lib/posts";
import { articleToPost } from "../lib/article-post";

const PAGE_SIZE = 10;

export default function PublicBlogPage({
  initialPage,
}: {
  initialPage: number;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadArticles() {
      try {
        const articles = await getPublishedArticles();
        setPosts(articles.map(articleToPost));
      } catch (err) {
        console.error("Failed to load blog articles:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const current = Math.min(Math.max(initialPage, 1), pages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = posts.slice(start, start + PAGE_SIZE);

  return (
    <main>
      <section className="page-hero blog-hero">
        <div className="blog-hero-layout">
          <div className="blog-hero-copy">
            <BackButton />
            <span className="section-label">ALL STORIES</span>
            <h1>Blogs</h1>
            <p>Every story we have published, newest first.</p>
          </div>

          <div className="blog-hero-ad">
            <AdSlot name="blog-top" height={180} />
          </div>
        </div>
      </section>

      <section className="latest-section list-section">
        {loading ? (
          <p>Loading articles...</p>
        ) : error ? (
          <p>Unable to load articles. Please try again later.</p>
        ) : posts.length === 0 ? (
          <p>No published articles yet. Check back soon.</p>
        ) : (
          <>
            <div className="blog-grid">
              {visible.map((post, i) => (
                <PostCard
                  post={post}
                  index={start + i}
                  variant="tall"
                  key={post.slug}
                />
              ))}
            </div>

            <Pagination
              current={current}
              pages={pages}
              basePath="/blog"
            />
          </>
        )}
      </section>
    </main>
  );
}