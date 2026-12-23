"use client";

import { useEffect, useState } from "react";

import BackButton from "./BackButton";
import PostCard from "./PostCard";
import AdSlot from "./AdSlot";
import Pagination from "./Pagination";

import {
  getPublishedArticlesPage,
  type Article,
  type ArticleCursor,
  type PublishedArticlePage,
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
    readTime: Math.max(1, Math.ceil(words.length / 200)) + " min read",
    date: date.toISOString().slice(0, 10),
    style: getArticleStyle(article.category),
    imageUrl: article.imageUrl,
    body: [],
  };
}

function cursorHref(
  direction: "after" | "before",
  cursor: ArticleCursor,
  page: number,
) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set(direction + "Time", String(cursor.publishedAt));
  params.set(direction + "Id", cursor.id);
  return "/blog?" + params.toString();
}

export default function PublicBlogPage({
  initialPage,
  afterCursor,
  beforeCursor,
}: {
  initialPage: number;
  afterCursor?: ArticleCursor;
  beforeCursor?: ArticleCursor;
}) {
  const [pageData, setPageData] = useState<PublishedArticlePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      setLoading(true);
      setError(false);

      try {
        const result = await getPublishedArticlesPage({
          pageSize: PAGE_SIZE,
          after: afterCursor,
          before: beforeCursor,
        });

        if (active) setPageData(result);
      } catch (err) {
        console.error("Failed to load blog articles:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadArticles();

    return () => {
      active = false;
    };
  }, [
    afterCursor?.publishedAt,
    afterCursor?.id,
    beforeCursor?.publishedAt,
    beforeCursor?.id,
  ]);

  const current = Math.max(1, initialPage);
  const posts = pageData?.articles.map(toPost) ?? [];
  const previousHref =
    current > 1
      ? current === 2
        ? "/blog"
        : pageData?.firstCursor
          ? cursorHref("before", pageData.firstCursor, current - 1)
          : undefined
      : undefined;
  const nextHref =
    pageData?.hasNext && pageData.lastCursor
      ? cursorHref("after", pageData.lastCursor, current + 1)
      : undefined;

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
              {posts.map((post, index) => (
                <PostCard
                  post={post}
                  index={(current - 1) * PAGE_SIZE + index}
                  variant="tall"
                  key={post.slug}
                />
              ))}
            </div>

            <Pagination
              current={current}
              previousHref={previousHref}
              nextHref={nextHref}
            />
          </>
        )}
      </section>
    </main>
  );
}
