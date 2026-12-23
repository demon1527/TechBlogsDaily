"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import AdSlot from "./AdSlot";

import {
  subscribeToPublishedArticles,
  type Article,
} from "../lib/firebase/articles";

function getReadTime(content: string) {
  const plainText = content.replace(/<[^>]*>/g, " ");
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;

  return `${Math.max(1, Math.ceil(words / 200))} MIN READ`;
}

function getArtworkClass(category: string) {
  return category.toLowerCase().includes("space")
    ? "space-art"
    : "robotics-art";
}

export default function FeaturedSection({
  heading = true,
}: {
  heading?: boolean;
}) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToPublishedArticles(
      (data) => {
        const featuredArticles = data
          .filter((article) => article.featured)
          .sort((a, b) => {
            const aTime =
              a.featuredAt?.getTime() ??
              a.publishedAt?.getTime() ??
              a.createdAt?.getTime() ??
              0;

            const bTime =
              b.featuredAt?.getTime() ??
              b.publishedAt?.getTime() ??
              b.createdAt?.getTime() ??
              0;

            return bTime - aTime;
          });

        setArticles(featuredArticles);
        setLoading(false);
        setError(false);
      },
      () => {
        setError(true);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  if (loading) return null;

  if (error) {
    return (
      <p className="empty-state">
        Unable to load featured stories.
      </p>
    );
  }

  const [main, ...extra] = articles;

  if (!main) return null;

  return (
    <section className="featured-section" id="featured">
      {heading && (
        <div className="section-heading">
          <div>
            <span className="section-label">
              HANDPICKED FOR YOU
            </span>

            <h2>
              Stories worth <span>your time.</span>
            </h2>
          </div>

          <Link href="/blog" className="text-link">
            EXPLORE ALL STORIES →
          </Link>
        </div>
      )}

      {/* MAIN ARTICLE + ADVERTISEMENT */}
      <div className="featured-grid featured-top-layout">

        <article className="featured-main">
          <Link
            href={`/blog/${main.slug}`}
            className="card-link"
          >
            <div className="featured-art">
              {main.imageUrl ? (
                <img
                  src={main.imageUrl}
                  alt={main.title}
                  className="featured-image"
                />
              ) : (
                <div className="ai-art">
                  <div className="ai-ring ai-ring-one" />
                  <div className="ai-ring ai-ring-two" />
                  <span>AI</span>
                </div>
              )}

              <span className="art-label">
                FEATURED STORY
              </span>

              <span className="art-number">
                FEATURED / 001
              </span>
            </div>

            <div className="featured-copy">
              <span className="article-category">
                {main.category.toUpperCase()}
              </span>

              <h3>{main.title}</h3>

              <p>{main.description}</p>

              <div className="article-meta">
                <span>
                  {(main.author || "TECHBLOGSDAILY EDITORIAL").toUpperCase()}
                </span>

                <span>{getReadTime(main.content)}</span>
              </div>
            </div>
          </Link>
        </article>

        <div className="featured-ad">
          <AdSlot
            name="featured-sidebar"
            height={330}
          />
        </div>

      </div>

      {/* REMAINING FEATURED ARTICLES */}
      {extra.length > 0 && (
        <div className="featured-extra-grid">
          {extra.map((article, index) => (
            <article
              className="featured-extra-card"
              key={article.id}
            >
              <Link
                href={`/blog/${article.slug}`}
                className="card-link"
              >
                <div
                  className={`featured-extra-art ${getArtworkClass(article.category)}`}
                >
                  {article.imageUrl ? (
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="featured-image"
                      loading="lazy"
                    />
                  ) : getArtworkClass(article.category) === "space-art" ? (
                    <div className="planet" />
                  ) : (
                    <div className="robot-shape">+</div>
                  )}
                </div>

                <div className="featured-extra-copy">
                  <span className="article-category">
                    {article.category.toUpperCase()}
                  </span>

                  <h3>{article.title}</h3>

                  <p>{article.description}</p>

                  <span className="article-time">
                    FEATURED / {String(index + 2).padStart(3, "0")}
                    {" · "}
                    {getReadTime(article.content)}
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}