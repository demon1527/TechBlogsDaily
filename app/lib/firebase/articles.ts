import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
  query,
  where,
} from "firebase/firestore";

import { db } from "./firestore";
import { sanitizeArticleHtml } from "../security/sanitize";

export type ArticleStatus = "draft" | "published" | "scheduled";

export type ArticleInput = {
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  imageUrl: string;
  status: ArticleStatus;
  author: string;
  scheduledAt: Date | null;
  publishedAt?: Date | null;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  imageUrl: string;
  featured: boolean;
  featuredAt: Date | null;
  status: ArticleStatus;
  author: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  publishedAt: Date | null;
  scheduledAt: Date | null;
};

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }

  if (value instanceof Date) {
    return value;
  }

  return null;
}

function mapArticle(
  id: string,
  data: Record<string, any>,
): Article {
  const status: ArticleStatus =
    data.status === "published" || data.status === "scheduled"
      ? data.status
      : "draft";

  return {
    id,
    title: data.title ?? "",
    slug: data.slug ?? "",
    description: data.description ?? "",
    content: data.content ?? "",
    category: data.category ?? "",
    imageUrl: data.imageUrl ?? "",
    featured: data.featured === true,
    featuredAt: toDate(data.featuredAt),
    status,
    author: data.author ?? "",
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    publishedAt: toDate(data.publishedAt),
    scheduledAt: toDate(data.scheduledAt),
  };
}

export async function getArticles(): Promise<Article[]> {
  const snapshot = await getDocs(collection(db, "articles"));

  return snapshot.docs
    .map((document) =>
      mapArticle(document.id, document.data()),
    )
    .sort(
      (a, b) =>
        (b.updatedAt?.getTime() ?? 0) -
        (a.updatedAt?.getTime() ?? 0),
    );
}

export async function getPublishedArticles(): Promise<Article[]> {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
  );

  const snapshot = await getDocs(articlesQuery);

  return snapshot.docs
    .map((document) =>
      mapArticle(document.id, document.data()),
    )
    .sort(
      (a, b) =>
        (b.publishedAt?.getTime() ?? b.createdAt?.getTime() ?? 0) -
        (a.publishedAt?.getTime() ?? a.createdAt?.getTime() ?? 0),
    );
}

export function subscribeToArticles(
  onData: (articles: Article[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    collection(db, "articles"),
    (snapshot) => {
      const articles = snapshot.docs
        .map((document) =>
          mapArticle(document.id, document.data()),
        )
        .sort(
          (a, b) =>
            (b.updatedAt?.getTime() ?? 0) -
            (a.updatedAt?.getTime() ?? 0),
        );

      onData(articles);
    },
    (error) => onError(error),
  );
}

export function subscribeToPublishedArticles(
  onData: (articles: Article[]) => void,
  onError: (error: Error) => void,
) {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
  );

  return onSnapshot(
    articlesQuery,
    (snapshot) => {
      const articles = snapshot.docs
        .map((document) =>
          mapArticle(document.id, document.data()),
        )
        .sort(
          (a, b) =>
            (b.publishedAt?.getTime() ?? b.createdAt?.getTime() ?? 0) -
            (a.publishedAt?.getTime() ?? a.createdAt?.getTime() ?? 0),
        );

      onData(articles);
    },
    (error) => onError(error),
  );
}

export async function deleteArticle(id: string) {
  await deleteDoc(doc(db, "articles", id));
}

export async function createArticle(data: ArticleInput) {
  const articleData = {
    title: data.title,
    slug: data.slug,
    description: data.description,
    content: sanitizeArticleHtml(data.content),
    category: data.category,
    imageUrl: data.imageUrl,
    featured: false,
    featuredAt: null,
    status: data.status,
    author: data.author,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    publishedAt:
      data.status === "published" ? serverTimestamp() : null,
    scheduledAt: data.scheduledAt,
  };

  return await addDoc(collection(db, "articles"), articleData);
}

export async function updateArticle(
  id: string,
  data: ArticleInput,
) {
  const articleData = {
    title: data.title,
    slug: data.slug,
    description: data.description,
    content: sanitizeArticleHtml(data.content),
    category: data.category,
    imageUrl: data.imageUrl,
    status: data.status,
    author: data.author,
    updatedAt: serverTimestamp(),
    publishedAt:
      data.status === "published"
        ? data.publishedAt ?? serverTimestamp()
        : null,
    scheduledAt: data.scheduledAt,
  };

  await updateDoc(doc(db, "articles", id), articleData);
}

export async function setArticleFeatured(
  id: string,
  featured: boolean,
) {
  await updateDoc(doc(db, "articles", id), {
    featured,
    featuredAt: featured ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}