import type { Metadata } from "next";
import PublicBlogPage from "../../components/PublicBlogPage";

export const metadata: Metadata = {
  title: "All Blogs",
  description: "Browse the latest published articles on TechBlogsDaily.",
};

export default function BlogIndex() {
  return <PublicBlogPage initialPage={1} />;
}