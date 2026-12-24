import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/site";

export const revalidate = 3600;

// Keep the sitemap independent of the browser Firebase SDK. Dynamic article
// and category links are discoverable through the public site navigation.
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

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries;
}
