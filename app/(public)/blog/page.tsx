import type { Metadata } from "next";
import BackButton from "../../components/BackButton";
import { posts } from "../../lib/posts";
import PostCard from "../../components/PostCard";
import AdSlot from "../../components/AdSlot";

export const metadata: Metadata = {
  title: "Latest Stories",
  description: "All the newest technology, science and innovation stories from TechBlogsDaily.",
};

export default function BlogIndex() {
  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">ALL STORIES</span>
        <h1>The latest from TechBlogsDaily</h1>
        <p>Technology, science and innovation, explained clearly.</p>
      </section>

      <div className="ad-wrap">
        <AdSlot name="blog-top" height={120} />
      </div>

      <section className="latest-section list-section">
        <div className="latest-grid">
          {posts.map((post, i) => (
            <PostCard post={post} index={i} key={post.slug} />
          ))}
        </div>
      </section>
    </main>
  );
}

