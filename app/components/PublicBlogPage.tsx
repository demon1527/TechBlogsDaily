"use client";

import { useEffect, useState } from "react";

import BackButton from "./BackButton";
import PostCard from "./PostCard";
import AdSlot from "./AdSlot";
import Pagination from "./Pagination";

import {
  getPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

import type { Post } from "../lib/posts";

const PAGE_SIZE = 10;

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
    readTime: `${Math.max(1, Math.ceil(words.length / 200))} min read`,
    date: date.toISOString().slice(0, 10),
    style: getArticleStyle(article.category),
    imageUrl: article.imageUrl,
    body: [],
  };
}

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
        setPosts(articles.map(toPost));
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
      <section className="page-hero">
        <BackButton />
        <span className="section-label">ALL STORIES</span>
        <h1>Blogs</h1>
        <p>Every story we have published, newest first.</p>
      </section>

      <div className="ad-wrap">
        <AdSlot name="blog-top" height={120} />
      </div>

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