import type { Article } from "./firebase/articles";
import type { Post } from "./posts";

export function getArticleStyle(category: string): Post["style"] {
  const value = category.toLowerCase();

  if (value.includes("artificial intelligence")) return "ai";
  if (value.includes("space")) return "space";

  return "engineering";
}

export function articleToPost(article: Article): Post {
  const date =
    article.publishedAt ?? article.createdAt ?? article.updatedAt ?? new Date();

  const words = article.content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    slug: article.slug,
    category: article.category,
    title: article.title,
    description: article.description,
    readTime: `${Math.max(1, Math.ceil(words.length / 200))} min read`,
    date: date.toISOString().slice(0, 10),
    style: getArticleStyle(article.category),
    imageUrl: article.imageUrl,
    author: article.author,
    body: [],
  };
}

export function articleTime(article: Article): number {
  return (
    article.publishedAt?.getTime() ??
    article.createdAt?.getTime() ??
    article.updatedAt?.getTime() ??
    0
  );
}
