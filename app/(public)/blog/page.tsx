import type { Metadata } from "next";
import PublicBlogPage from "../../components/PublicBlogPage";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
};

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;

  const initialPage = Math.max(
    1,
    parseInt(page ?? "1", 10) || 1
  );

  return <PublicBlogPage initialPage={initialPage} />;
}