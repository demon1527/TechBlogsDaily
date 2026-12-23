import { toSlug } from "./slug";

export type Post = {
  slug: string;
  category: string;
  title: string;
  description: string;
  readTime: string;
  date: string;
  style: "ai" | "space" | "engineering";
  featured?: boolean;
  imageUrl?: string;
  body: string[];
};

export { toSlug };

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const symbols: Record<Post["style"], string> = {
  ai: "AI",
  space: "✳",
  engineering: "⌘",
};
