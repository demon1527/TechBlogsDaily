"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { subscribeToPublishedArticles, type Article } from "../lib/firebase/articles";

export default function FeaturedSection({ heading = true }: { heading?: boolean }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToPublishedArticles(
      (data) => {
        const featured = data.filter((article) => article.featured).sort((a, b) =>
          (b.featuredAt?.getTime() ?? b.publishedAt?.getTime() ?? 0) -
          (a.featuredAt?.getTime() ?? a.publishedAt?.getTime() ?? 0)
        );
        setArticles(featured);
        setLoading(false);
      },
      (err) => { console.error("Featured articles failed:", err); setError(true); setLoading(false); },
    );
    return () => unsubscribe();
  }, []);

  return (
    <section className="featured-page-section">
      {heading && <header className="featured-page-heading"><span>EDITOR'S PICKS</span><h2>Featured Stories</h2></header>}
      {loading ? <p className="home-articles-message">Loading featured stories...</p>
        : error ? <p className="home-articles-message">Unable to load featured stories.</p>
        : articles.length === 0 ? <p className="home-articles-message">No featured stories yet.</p>
        : <div className="featured-article-grid">
          {articles.map((article) => (
            <article className="home-article-card" key={article.id}>
              <Link href={`/blog/${article.slug}`} className="home-article-link">
                <div className="home-article-image">
                  {article.imageUrl ? <img src={article.imageUrl} alt={article.title} loading="lazy" /> : <div className="home-article-placeholder">TECHBLOGSDAILY</div>}
                </div>
                <div className="home-article-content">
                  <span className="home-article-category">{article.category}</span>
                  <h2>{article.title}</h2>
                  <p>{article.description}</p>
                  <div className="home-article-meta"><span>{article.author || "TechBlogsDaily Editorial"}</span><span>{article.publishedAt?.toLocaleDateString("en-US") ?? "Recently published"}</span></div>
                </div>
              </Link>
            </article>
          ))}
        </div>}
    </section>
  );
}
