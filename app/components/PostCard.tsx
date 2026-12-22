import Link from "next/link";
import { symbols, type Post } from "../lib/posts";

export default function PostCard({ post, index }: { post: Post; index: number }) {
  return (
    <article className="latest-card">
      <Link href={`/blog/${post.slug}`} className="card-link">
        <div className={`latest-art ${post.style}`}>
          <span className="art-number">
            {String(index + 1).padStart(2, "0")} / TECHBLOGSDAILY
          </span>
          <span className="latest-art-symbol">{symbols[post.style]}</span>
          <span className="art-label">READ STORY ↗</span>
        </div>

        <div className="latest-card-copy">
          <span className="article-category">{post.category.toUpperCase()}</span>
          <h3>{post.title}</h3>
          <p>{post.description}</p>
          <div className="article-meta">
            <span>TECHBLOGSDAILY</span>
            <span>{post.readTime.toUpperCase()}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
