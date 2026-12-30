import Link from "next/link";
import { isSafeImageUrl } from "../lib/security/urls";
import type { Post } from "../lib/posts";

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The one article card used across the whole site (home, Blogs, categories,
 * Featured, related stories). The cover image fills the card and the category,
 * title, summary and details sit on top of it.
 */
export default function PostCard({
  post,
  variant = "default",
  badge,
}: {
  post: Post;
  /** Kept so existing callers that still pass it keep compiling. */
  index?: number;
  variant?: "default" | "tall" | "feature";
  badge?: string;
}) {
  const hasImage = !!post.imageUrl && isSafeImageUrl(post.imageUrl);
  const classes = ["latest-card", "ov-card"];
  if (variant !== "default") classes.push(variant);

  return (
    <article className={classes.join(" ")}>
      <Link href={`/blog/${post.slug}`} className="card-link">
        {hasImage ? (
          <img
            src={post.imageUrl}
            alt=""
            className="ov-image"
            loading="lazy"
          />
        ) : (
          <div className={`ov-fallback ${post.style}`} aria-hidden="true">
            <img src="/branding/tbd-icon-transparent.png" alt="" />
          </div>
        )}

        <div className="ov-shade" aria-hidden="true" />

        {badge && <span className="ov-badge">{badge}</span>}
        <span className="ov-arrow" aria-hidden="true">
          &#8599;
        </span>

        <div className="ov-copy">
          <span className="ov-tag">{post.category}</span>
          <h3>{post.title}</h3>
          <p>{post.description}</p>
          <div className="ov-meta">
            <span>{post.author || "TechBlogsDaily"}</span>
            <span>{formatDate(post.date)}</span>
            <span>{post.readTime}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
