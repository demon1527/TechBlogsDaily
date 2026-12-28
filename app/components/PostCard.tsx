import Link from "next/link";
import { formatDate, symbols, type Post } from "../lib/posts";

export default function PostCard({
  post,
  index,
  variant = "default",
}: {
  post: Post;
  index: number;
  variant?: "default" | "tall";
}) {
  return (
    <article className={`latest-card${variant === "tall" ? " tall" : ""}`}>
      <Link href={`/blog/${post.slug}`} className="card-link">
        <div className={`latest-art ${post.style}`}>
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.title}
              className="card-featured-image"
            />
          ) : (
            <span className="latest-art-symbol">
              {symbols[post.style]}
            </span>
          )}

          <span className="art-number">
            {String(index + 1).padStart(2, "0")} / TECHBLOGSDAILY
          </span>

          <span className="art-label">READ STORY &#8599;</span>
        </div>

        <div className="latest-card-copy">
          <span className="article-category">
            {post.category.toUpperCase()}
          </span>

          <h3>{post.title}</h3>
          <p>{post.description}</p>

          <div className="article-meta">
            <span>{post.author || "TechBlogsDaily Editorial"} · {formatDate(post.date)}</span>
            <span>{post.readTime.toUpperCase()}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}