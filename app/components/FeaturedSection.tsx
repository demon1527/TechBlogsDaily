"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdSlot from "./AdSlot";
import PostCard from "./PostCard";
import { articleToPost } from "../lib/article-post";
import type { Article } from "../lib/firebase/articles";

export default function FeaturedSection({ heading = true }: { heading?: boolean }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void import("../lib/firebase/articles").then(({ subscribeToFeaturedArticles }) => {
      if (!active) return;
      unsubscribe = subscribeToFeaturedArticles(
        (data) => {
          if (!active) return;
          setArticles(data);
          setLoading(false);
          setError(false);
        },
        (err) => {
          console.error("Featured articles failed to load:", err);
          if (!active) return;
          setError(true);
          setLoading(false);
        },
      );
    }).catch((err) => {
      console.error("Could not initialize featured articles:", err);
      if (!active) return;
      setError(true);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (loading) return null;
  if (error) return <p className="empty-state">Unable to load featured stories.</p>;

  const [main, ...extra] = articles;
  if (!main) return null;

  return (
    <section className="featured-section" id="featured">
      {heading && (
        <div className="section-heading">
          <div>
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>Stories worth <span>your time.</span></h2>
          </div>
          <Link href="/blog" className="text-link">EXPLORE ALL STORIES →</Link>
        </div>
      )}

      <div className="featured-grid featured-top-layout">
        <PostCard post={articleToPost(main)} variant="feature" badge="FEATURED STORY" />
        <div className="featured-ad">
          <AdSlot name="featured-sidebar" height={330} />
        </div>
      </div>

      {extra.length > 0 && (
        <div className="featured-extra-grid">
          {extra.map((article) => (
            <PostCard post={articleToPost(article)} badge="FEATURED" key={article.id} />
          ))}
        </div>
      )}
    </section>
  );
}
