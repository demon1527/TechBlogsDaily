import type { Metadata } from "next";
import BackButton from "../../components/BackButton";
import { posts } from "../../lib/posts";
import PostCard from "../../components/PostCard";
import AdSlot from "../../components/AdSlot";
import Pagination from "../../components/Pagination";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
};

const PAGE_SIZE = 10; // 5 rows of 2

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const current = Math.min(Math.max(parseInt(page ?? "1", 10) || 1, 1), pages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = posts.slice(start, start + PAGE_SIZE);

  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">ALL STORIES</span>
        <h1>Blogs</h1>
        <p>Every story we have published, newest first.</p>
      </section>

      <div className="ad-wrap">
        <AdSlot name="blog-top" height={120} />
      </div>

      <section className="latest-section list-section">
        <div className="blog-grid">
          {visible.map((post, i) => (
            <PostCard post={post} index={start + i} variant="tall" key={post.slug} />
          ))}
        </div>

        <Pagination current={current} pages={pages} basePath="/blog" />
      </section>
    </main>
  );
}
