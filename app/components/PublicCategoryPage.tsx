"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import PageHero from "./PageHero";
import PostCard from "./PostCard";

import {
  getPublishedArticlesByCategoryPage,
  type Article,
  type ArticleCursor,
  type PublishedArticlePage,
} from "../lib/firebase/articles";
import type { Category } from "../lib/firebase/categories";
import type { Post } from "../lib/posts";

const PAGE_SIZE = 9;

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
  const [pageData, setPageData] = useState<PublishedArticlePage | null>(null);
  const [cursor, setCursor] = useState<{
    after?: ArticleCursor;
    before?: ArticleCursor;
  }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
    setCursor({});
  }, [categoryName]);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      setLoading(true);
      setError(false);

      try {
        const result = await getPublishedArticlesByCategoryPage({
          category: categoryName,
          pageSize: PAGE_SIZE,
          after: cursor.after,
          before: cursor.before,
        });

        if (!active) return;

        setPageData(result);
        setPosts(result.articles.map(toPost));
      } catch (err) {
        console.error("Failed to load category articles:", err);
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
    categoryName,
    cursor.after?.publishedAt,
    cursor.after?.id,
    cursor.before?.publishedAt,
    cursor.before?.id,
  ]);

  function goToPreviousPage() {
    if (currentPage <= 1 || !pageData?.firstCursor) return;

    if (currentPage === 2) {
      setCursor({});
    } else {
      setCursor({ before: pageData.firstCursor });
    }

    setCurrentPage((page) => page - 1);
  }

  function goToNextPage() {
    if (!pageData?.hasNext || !pageData.lastCursor) return;

    setCursor({ after: pageData.lastCursor });
    setCurrentPage((page) => page + 1);
  }

  return (
    <main>
      <PageHero
        eyebrow="CATEGORY"
        title={categoryName}
        description="Browse the latest published stories in this topic."
        adName="category-hero"
      />

      <section className="latest-section list-section">
        {loading ? (
          <p>Loading articles...</p>
        ) : error ? (
          <p>Unable to load articles. Please try again later.</p>
        ) : posts.length > 0 ? (
          <>
            <div className="latest-grid">
              {posts.map((post, index) => (
                <PostCard post={post} index={index} key={post.slug} />
              ))}
            </div>

            {(currentPage > 1 || pageData?.hasNext) && (
              <nav className="pagination" aria-label="Category pages">
                <button
                  type="button"
                  className="page-num"
                  onClick={goToPreviousPage}
                  disabled={currentPage <= 1}
                >
                  &#8592; Previous
                </button>
                <span className="page-current">Page {currentPage}</span>
                <button
                  type="button"
                  className="page-num"
                  onClick={goToNextPage}
                  disabled={!pageData?.hasNext}
                >
                  Next &#8594;
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>No published stories in this topic yet. Browse other topics.</p>
            <div className="category-list">
              {availableCategories
                .filter((category) => category.slug !== categorySlug)
                .map((category) => (
                  <Link
                    href={`/category/${category.slug}`}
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
