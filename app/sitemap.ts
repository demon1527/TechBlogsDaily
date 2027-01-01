import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/site";
import { getPublishedArticles } from "./lib/firebase/articles";
import { getCategories } from "./lib/firebase/categories";

const sitemapEntries: MetadataRoute.Sitemap = [
  { url: SITE_URL + "/", changeFrequency: "daily", priority: 1 },
  { url: SITE_URL + "/blog", changeFrequency: "daily", priority: 0.9 },
  { url: SITE_URL + "/features", changeFrequency: "monthly", priority: 0.7 },
  { url: SITE_URL + "/submit-article", changeFrequency: "monthly", priority: 0.4 },
  { url: SITE_URL + "/categories", changeFrequency: "weekly", priority: 0.8 },
  { url: SITE_URL + "/featured", changeFrequency: "weekly", priority: 0.8 },
  { url: SITE_URL + "/about", changeFrequency: "monthly", priority: 0.5 },
  { url: SITE_URL + "/contact", changeFrequency: "monthly", priority: 0.5 },
  { url: SITE_URL + "/privacy-policy", changeFrequency: "yearly", priority: 0.2 },
  { url: SITE_URL + "/terms-conditions", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (import.meta.env.VITE_SKIP_FIREBASE_PRERENDER === "true" || !import.meta.env.VITE_FIREBASE_API_KEY || !import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return sitemapEntries;
  }

  const [articles, categories] = await Promise.all([
    getPublishedArticles(),
    getCategories(),
  ]);

  return [
    ...sitemapEntries,
    ...articles.map((article) => ({
      url: SITE_URL + "/blog/" + encodeURIComponent(article.slug),
      lastModified: article.updatedAt ?? article.publishedAt ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...categories.map((category) => ({
      url: SITE_URL + "/category/" + encodeURIComponent(category.slug),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
