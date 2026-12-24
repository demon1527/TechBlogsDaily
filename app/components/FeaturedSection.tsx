"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  subscribeToPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

export default function FeaturedSection() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToPublishedArticles(
      (data) => {
        const featured = data
          .filter((article) => article.featured)
          .sort((a, b) => {
            const aTime =
              a.featuredAt?.getTime() ??
              a.publishedAt?.getTime() ??
              0;

            const bTime =
              b.featuredAt?.getTime() ??
              b.publishedAt?.getTime() ??
              0;

            return bTime - aTime;
          })
          .slice(0, 4);

        setArticles(featured);
        setLoading(false);
      },
      (error) => {
        console.error("Featured articles failed:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  if (loading || articles.length === 0) return null;

  const [main, middle, ...side] = articles;

  return (
    <section className="tp-featured">
      <div className="tp-section-heading">
        <div>
          <span>EDITOR'S PICKS</span>
          <h2>Featured Stories</h2>
        </div>

        <Link href="/featured">
          VIEW ALL STORIES ↗
        </Link>
      </div>

      <div className="tp-featured-grid">

        {main && (
          <Link
            href={`/blog/${main.slug}`}
            className="tp-featured-card tp-featured-main"
          >
            <div className="tp-featured-image">
              {main.imageUrl && (
                <img src={main.imageUrl} alt={main.title} />
              )}
            </div>

            <div className="tp-featured-overlay">
              <span>{main.category}</span>
              <h3>{main.title}</h3>
              <p>{main.description}</p>
            </div>
          </Link>
        )}

        {middle && (
          <Link
            href={`/blog/${middle.slug}`}
            className="tp-featured-card tp-featured-middle"
          >
            <div className="tp-featured-image">
              {middle.imageUrl && (
                <img src={middle.imageUrl} alt={middle.title} />
              )}
            </div>

            <div className="tp-featured-overlay">
              <span>{middle.category}</span>
              <h3>{middle.title}</h3>
            </div>
          </Link>
        )}

        <div className="tp-featured-side">
          {side.map((article) => (
            <Link
              href={`/blog/${article.slug}`}
              className="tp-featured-card"
              key={article.id}
            >
              <div className="tp-featured-image">
                {article.imageUrl && (
                  <img src={article.imageUrl} alt={article.title} />
                )}
              </div>

              <div className="tp-featured-overlay">
                <span>{article.category}</span>
                <h3>{article.title}</h3>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}