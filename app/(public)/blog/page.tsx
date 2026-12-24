import type { Metadata } from "next";
import BlogFolders from "../../components/BlogFolders";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Explore all TechBlogsDaily articles organized by topic.",
};

export default function BlogIndex() {
  return <BlogFolders />;
}