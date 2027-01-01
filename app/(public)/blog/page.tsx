import type { Metadata } from "next";
import BlogIndexClient from "../../components/BlogIndexClient";
import { SITE_URL } from "../../lib/site";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
  alternates: { canonical: SITE_URL + "/blog" },
  openGraph: {
    title: "TechBlogsDaily Blogs",
    description:
      "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
    url: SITE_URL + "/blog",
    type: "website",
  },
};

export default function BlogIndex() {
  return <BlogIndexClient />;
}
