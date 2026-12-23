import {
  collection,
  getDocs,
  Timestamp,
} from "firebase/firestore";

import { db } from "./firestore";

export type ArticleStatus = "draft" | "published" | "scheduled";

export type Article = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  imageUrl: string;
  status: ArticleStatus;
  author: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  publishedAt: Date | null;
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

export async function getArticles(): Promise<Article[]> {
  const snapshot = await getDocs(collection(db, "articles"));

  return snapshot.docs
    .map((document) => {
      const data = document.data();

      return {
        id: document.id,
        title: data.title ?? "",
        slug: data.slug ?? "",
        description: data.description ?? "",
        content: data.content ?? "",
        category: data.category ?? "",
        imageUrl: data.imageUrl ?? "",
        status: data.status ?? "draft",
        author: data.author ?? "",
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
        publishedAt: toDate(data.publishedAt),
      } as Article;
    })
    .sort(
      (a, b) =>
        (b.createdAt?.getTime() ?? 0) -
        (a.createdAt?.getTime() ?? 0)
    );
}