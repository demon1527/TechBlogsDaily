"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishedArticles, type Article } from "../lib/firebase/articles";
import { formatDate, symbols, toSlug, type Post } from "../lib/posts";
import { sanitizeArticleHtml } from "../lib/security/sanitize";
import BackButton from "./BackButton";
import PostCard from "./PostCard";
import AdSlot from "./AdSlot";

function getArticleStyle(category: string): Post["style"] {
  const value = category.toLowerCase();
  if (value.includes("artificial intelligence")) return "ai";
  if (value.includes("space")) return "space";
  return "engineering";
}

function toPost(article: Article): Post {
  const date = article.publishedAt ?? article.createdAt ?? article.updatedAt ?? new Date();
  const words = article.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean);
  return {
    slug: article.slug, category: article.category, title: article.title,
    description: article.description,
    readTime: `${Math.max(1, Math.ceil(words.length / 200))} min read`,
    date: date.toISOString().slice(0, 10), style: getArticleStyle(article.category),
    imageUrl: article.imageUrl, body: [],
  };
}

function highlightHtml(html: string, term: string) {
  if (!term.trim()) return html;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(${escaped})`, "gi");
  return html.split(/(<[^>]+>)/g).map((part) =>
    part.startsWith("<") ? part : part.replace(pattern, "<mark class=\"search-highlight\">$1</mark>")
  ).join("");
}

export default function PublicArticlePage({ slug, searchTerm = "" }: { slug: string; searchTerm?: string }) {
  const [post, setPost] = useState<Article | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getPublishedArticles().then((articles) => {
      const found = articles.find((article) => article.slug === slug);
      setPost(found ?? null);
      setRelated(articles.filter((article) => article.slug !== slug).slice(0, 3).map(toPost));
    }).catch((err) => {
      console.error("Failed to load article:", err);
      setError(true);
    }).finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (post && searchTerm) {
      const timer = window.setTimeout(() => {
        document.querySelector(".search-highlight")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [post, searchTerm]);

  if (loading) return <main className="post"><p>Loading article...</p></main>;
  if (error) return <main className="post"><p>Unable to load this article. Please try again later.</p><Link href="/blog" className="back-link">Back to all stories</Link></main>;
  if (!post) return <main className="post"><h1>Story not found</h1><p>This article may have been removed or is not published.</p><Link href="/blog" className="back-link">Back to all stories</Link></main>;

  const displayPost = toPost(post);
  const safeContent = sanitizeArticleHtml(post.content);
  const articleContent = searchTerm ? highlightHtml(safeContent, searchTerm) : safeContent;

  return (
    <main className="themed-page">
      <article className="post">
        <div className="post-top"><BackButton /></div>
        <header className="post-header">
          <Link href={`/category/${toSlug(post.category)}`} className="article-category">{post.category.toUpperCase()}</Link>
          <h1>{post.title}</h1>
          <p className="post-description">{post.description}</p>
          <div className="post-meta"><span>{post.author || "TechBlogsDaily Editorial"}</span><span>{formatDate(displayPost.date)}</span><span>{displayPost.readTime}</span></div>
        </header>
        {post.imageUrl ? <div className="post-art post-featured"><img src={post.imageUrl} alt={post.title} className="post-featured-image" /></div>
          : <div className={`post-art latest-art ${displayPost.style}`}><span className="latest-art-symbol">{symbols[displayPost.style]}</span></div>}
        {searchTerm && <p className="search-match-notice">Showing matches for <strong>“{searchTerm}”</strong> in this article.</p>}
        <div className="prose" dangerouslySetInnerHTML={{ __html: articleContent }} />
        <Link href="/blog" className="back-link">Back to all stories</Link>
      </article>
      {related.length > 0 && <section className="latest-section"><div className="section-heading"><div><span className="section-label">KEEP EXPLORING</span><h2>More <span>stories.</span></h2></div></div><div className="latest-grid">{related.map((p, i) => <PostCard post={p} index={i} key={p.slug} />)}</div></section>}
      <AdSlot name="post-bottom" height={250} />
    </main>
  );
}
