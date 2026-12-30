"use client";

import { useEffect, useState } from "react";
import {
  getAdminArticleCounts,
  getRecentAdminArticles,
  type Article,
  type AdminArticleCounts,
} from "./firebase/articles";
import {
  subscribeToAdminActivity,
  type AdminActivity,
} from "./firebase/activity";

export type ArticleStyle = "ai" | "space" | "engineering";

export type AdminArticle = {
  id: string;
  title: string;
  category: string;
  author: string;
  status: "draft" | "published" | "scheduled";
  date: string;
  featured: boolean;
};

export type AdminActivityItem = {
  id: string;
  text: string;
  date: string;
};

const EMPTY_COUNTS: AdminArticleCounts = {
  total: 0,
  published: 0,
  draft: 0,
  scheduled: 0,
};

export function mapAdminArticle(article: Article): AdminArticle {
  const date =
    article.publishedAt ??
    article.scheduledAt ??
    article.updatedAt ??
    article.createdAt;

  return {
    id: article.id,
    title: article.title,
    category: article.category,
    author: article.author,
    status: article.status,
    date: date?.toISOString() ?? "",
    featured: article.featured,
  };
}

function mapActivity(item: AdminActivity): AdminActivityItem {
  return {
    id: item.id,
    text: item.text,
    date: item.createdAt?.toISOString() ?? "",
  };
}

export function useAdminDashboardData() {
  const [stats, setStats] = useState<AdminArticleCounts>(EMPTY_COUNTS);
  const [recent, setRecent] = useState<AdminArticle[]>([]);
  const [activity, setActivity] = useState<AdminActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      getAdminArticleCounts(),
      getRecentAdminArticles(5),
    ])
      .then(([counts, articles]) => {
        if (!active) return;
        setStats(counts);
        setRecent(articles.map(mapAdminArticle));
      })
      .catch((err) => {
        console.error("Admin dashboard data failed to load:", err);
        if (active) setError("Unable to load dashboard statistics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const unsubscribe = subscribeToAdminActivity(
      (items) => {
        if (active) setActivity(items.map(mapActivity));
      },
      (err) => {
        console.error("Admin activity failed to load:", err);
        if (active) setError("Unable to load recent activity.");
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { stats, recent, activity, loading, error };
}

export function formatAdminDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function dateCaption(article: AdminArticle) {
  if (article.status === "scheduled") {
    return "Scheduled for " + formatAdminDate(article.date);
  }

  if (article.status === "published") {
    return "Published " + formatAdminDate(article.date);
  }

  return "Updated " + formatAdminDate(article.date);
}

export const STATUS_LABEL = {
  draft: "Draft",
  published: "Published",
  scheduled: "Scheduled",
} as const;
