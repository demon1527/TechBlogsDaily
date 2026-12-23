"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getPublishedArticleBySlug,
  getRelatedPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

import {
  formatDate,
  symbols,
  toSlug,
  type Post,
} from "../lib/posts";

import { sanitizeArticleHtml } from "../lib/security/sanitize";
import BackButton from "./BackButton";
import PostCard from "./PostCard";
import AdSlot from "./AdSlot";
import { SITE_URL } from "../lib/site";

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

export default function PublicArticlePage({ slug }: { slug: string }) {
  const [post, setPost] = useState<Article | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      try {
        const found = await getPublishedArticleBySlug(slug);

        if (!active) return;

        if (!found) {
          setPost(null);
          setRelated([]);
          return;
        }

        setPost(found);

        try {
          const relatedArticles = await getRelatedPublishedArticles(
            found.category,
            found.id,
            3,
          );

          if (active) setRelated(relatedArticles.map(toPost));
        } catch (relatedError) {
          console.error("Failed to load related articles:", relatedError);
          if (active) setRelated([]);
        }
      } catch (err) {
        console.error("Failed to load article:", err);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    setLoading(true);
    setError(false);
    loadArticle();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="post">
        <p>Loading article...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="post">
        <p>Unable to load this article. Please try again later.</p>
        <Link href="/blog" className="back-link">
          Back to all stories
        </Link>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="post">
        <h1>Story not found</h1>
        <p>This article may have been removed or is not published.</p>
        <Link href="/blog" className="back-link">
          Back to all stories
        </Link>
      </main>
    );
  }

  const displayPost = toPost(post);
  const articleStructuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: post.imageUrl ? [post.imageUrl] : undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: (post.updatedAt ?? post.publishedAt)?.toISOString(),
    author: {
      "@type": "Person",
      name: post.author || "TechBlogsDaily Editorial",
    },
    publisher: {
      "@type": "Organization",
      name: "TechBlogsDaily",
      logo: {
        "@type": "ImageObject",
        url: SITE_URL + "/branding/favicon-64.png",
      },
    },
    articleSection: post.category,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": SITE_URL + "/blog/" + encodeURIComponent(post.slug),
    },
  };
  const articleJsonLd = JSON.stringify(articleStructuredData).replace(/</g, "\\u003c");

  return (
    <main>
      <article className="post">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: articleJsonLd }}
        />
        <div className="post-top">
          <BackButton />
        </div>

        <header className="post-header post-header-with-ad">
          <div className="post-header-content">
            <Link
              href={`/category/${toSlug(post.category)}`}
              className="article-category"
            >
              {post.category.toUpperCase()}
            </Link>

            <h1>{post.title}</h1>
            <p className="post-description">{post.description}</p>

            <div className="post-meta">
              <span>{post.author || "TechBlogsDaily Editorial"}</span>
              <span>{formatDate(displayPost.date)}</span>
              <span>{displayPost.readTime}</span>
            </div>
          </div>

          <aside className="post-header-ad">
            <AdSlot name="post-top" height={250} />
          </aside>
        </header>

        {post.imageUrl ? (
          <div className="post-art post-featured">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="post-featured-image"
            />
          </div>
        ) : (
          <div className={`post-art latest-art ${displayPost.style}`}>
            <span className="latest-art-symbol">
              {symbols[displayPost.style]}
            </span>
          </div>
        )}

        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(post.content) }}
        />

        <Link href="/blog" className="back-link">
          Back to all stories
        </Link>
      </article>

      {related.length > 0 && (
        <section className="latest-section">
          <div className="section-heading">
            <div>
              <span className="section-label">KEEP EXPLORING</span>
              <h2>
                More <span>stories.</span>
              </h2>
            </div>
          </div>

          <div className="latest-grid">
            {related.map((item, index) => (
              <PostCard post={item} index={index} key={item.slug} />
            ))}
          </div>
        </section>
      )}

      <AdSlot name="post-bottom" height={250} />
    </main>
  );
}
