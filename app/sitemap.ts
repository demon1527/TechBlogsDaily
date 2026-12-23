import type { MetadataRoute } from "next";
import { getPublishedArticles } from "./lib/firebase/articles";
import { getCategories } from "./lib/firebase/categories";
import { SITE_URL } from "./lib/site";

export const revalidate = 3600;

const staticEntries: MetadataRoute.Sitemap = [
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
  const [articles, categories] = await Promise.all([
    getPublishedArticles().catch((error) => {
      console.error("Sitemap article query failed:", error);
      return [];
    }),
    getCategories().catch((error) => {
      console.error("Sitemap topic query failed:", error);
      return [];
    }),
  ]);

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: SITE_URL + "/blog/" + encodeURIComponent(article.slug),
    lastModified: article.updatedAt ?? article.publishedAt ?? new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: SITE_URL + "/category/" + encodeURIComponent(category.slug),
    lastModified: category.updatedAt ?? new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticEntries, ...categoryEntries, ...articleEntries];
}
