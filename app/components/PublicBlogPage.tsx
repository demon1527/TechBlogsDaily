"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BackButton from "./BackButton";
import AdSlot from "./AdSlot";
import { getPublishedArticles, type Article } from "../lib/firebase/articles";

const PAGE_SIZE = 10;

function dateLabel(date: Date | null) {
  return date ? date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "Recently published";
}

function excerpt(article: Article) {
  return article.description || article.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 180);
}

export default function PublicBlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getPublishedArticles().then(setArticles).catch((err) => {
      console.error("Failed to load blog articles:", err);
      setError(true);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return articles;
    return articles.filter((article) =>
      [article.title, article.description, article.category, article.content.replace(/<[^>]*>/g, " ")]
        .some((value) => value.toLocaleLowerCase().includes(term))
    );
  }, [articles, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function changePage(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  return (
    <main className="themed-page">
      <section className="page-hero blog-page-hero">
        <BackButton />
        <span className="section-label">ALL STORIES</span>
        <h1>All Blogs</h1>
        <p>Discover every story published by TechBlogsDaily.</p>
      </section>

      <div className="ad-wrap"><AdSlot name="blog-top" height={120} /></div>

      <section className="public-blog-content">
        <label className="blog-search">
          <span className="sr-only">Search all articles</span>
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => changeSearch(event.target.value)} placeholder="Search articles, topics or keywords..." />
          {query && <button type="button" onClick={() => changeSearch("")} aria-label="Clear search">×</button>}
        </label>
        <div className="blog-results-summary">
          {query ? `${filtered.length} results for “${query}”` : `${filtered.length} published articles`}
        </div>

        {loading ? <p className="home-articles-message">Loading articles...</p>
          : error ? <p className="home-articles-message">Unable to load articles. Please try again.</p>
          : visible.length === 0 ? <p className="home-articles-message">No articles match that search. Try another keyword.</p>
          : <div className="compact-blog-grid">
            {visible.map((article) => (
              <Link className="compact-blog-card" href={`/blog/${article.slug}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`} key={article.id}>
                <div className="compact-blog-image">
                  {article.imageUrl ? <img src={article.imageUrl} alt="" loading="lazy" /> : <span>TECHBLOGSDAILY</span>}
                </div>
                <div className="compact-blog-copy">
                  <span className="home-article-category">{article.category}</span>
                  <h2>{article.title}</h2>
                  <p>{excerpt(article)}</p>
                  <div className="compact-blog-meta"><span>{article.author || "TechBlogsDaily Editorial"}</span><span>{dateLabel(article.publishedAt ?? article.createdAt)}</span></div>
                </div>
              </Link>
            ))}
          </div>}

        {!loading && !error && pages > 1 && (
          <nav className="blog-pagination" aria-label="Blog pages">
            <button disabled={page === 1} onClick={() => changePage(page - 1)}>← Previous</button>
            <span>Page {page} of {pages}</span>
            <button disabled={page === pages} onClick={() => changePage(page + 1)}>Next →</button>
          </nav>
        )}
      </section>
    </main>
  );
}
