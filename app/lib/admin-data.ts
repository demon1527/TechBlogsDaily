import { useEffect, useState } from "react";
import {
  deleteArticle as deleteFirestoreArticle,
  subscribeToArticles,
  type ArticleStatus,
} from "./firebase/articles";

export type { ArticleStatus };

export type ArticleStyle = "ai" | "space" | "engineering";

export type AdminArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  status: ArticleStatus;
  date: string;
  updatedAt: string;
  style: ArticleStyle;
};

export type ActivityItem = {
  id: string;
  text: string;
  date: string;
};

function toISODate(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

function getStyle(category: string): ArticleStyle {
  const value = category.toLowerCase();

  if (value.includes("space")) return "space";
  if (value.includes("engineering")) return "engineering";

  return "ai";
}

export function useAdminData() {
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToArticles(
      (firebaseArticles) => {
        const mapped: AdminArticle[] = firebaseArticles.map((article) => {
          const relevantDate =
            article.status === "published"
              ? article.publishedAt ?? article.createdAt
              : article.status === "scheduled"
                ? article.scheduledAt
                : article.updatedAt;

          return {
            id: article.id,
            title: article.title,
            slug: article.slug,
            excerpt: article.description,
            category: article.category,
            author: article.author,
            status: article.status,
            date: toISODate(relevantDate),
            updatedAt: toISODate(article.updatedAt),
            style: getStyle(article.category),
          };
        });

        setArticles(mapped);
        setLoading(false);
        setError(null);
      },
      (firebaseError) => {
        console.error("Firestore articles error:", firebaseError);
        setError(firebaseError.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  async function removeArticle(id: string) {
    await deleteFirestoreArticle(id);
  }

  return {
    articles,
    activity: [] as ActivityItem[],
    loading,
    error,
    deleteArticle: removeArticle,
  };
}

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  published: "Published",
  draft: "Draft",
  scheduled: "Scheduled",
};

export function formatAdminDate(iso: string) {
  if (!iso) return "Not set";

  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function dateCaption(status: ArticleStatus) {
  if (status === "published") return "Published";
  if (status === "scheduled") return "Goes live";
  return "Last edited";
}