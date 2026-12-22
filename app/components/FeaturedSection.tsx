import Link from "next/link";
import { posts } from "../lib/posts";

export default function FeaturedSection({ heading = true }: { heading?: boolean }) {
  const [main, ...side] = posts.filter((p) => p.featured);
  if (!main) return null;

  return (
    <section className="featured-section" id="featured">
      {heading && (
        <div className="section-heading">
          <div>
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>
              Stories worth <span>your time.</span>
            </h2>
          </div>
          <Link href="/blog" className="text-link">
            EXPLORE ALL STORIES ↗
          </Link>
        </div>
      )}

      <div className="featured-grid">
        <article className="featured-main">
          <Link href={`/blog/${main.slug}`} className="card-link">
            <div className="featured-art">
              <span className="art-label">THE FUTURE OF AI</span>
              <div className="ai-art">
                <div className="ai-ring ai-ring-one" />
                <div className="ai-ring ai-ring-two" />
                <span>AI</span>
              </div>
              <span className="art-number">FEATURED / 001</span>
            </div>

            <div className="featured-copy">
              <span className="article-category">{main.category.toUpperCase()}</span>
              <h3>{main.title}</h3>
              <p>{main.description}</p>
              <div className="article-meta">
                <span>TECHBLOGSDAILY EDITORIAL</span>
                <span>{main.readTime.toUpperCase()}</span>
              </div>
            </div>
          </Link>
        </article>

        <div className="featured-side">
          {side.map((post, i) => (
            <article className="side-story" key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="card-link side-link">
                <div className={`side-art ${post.style === "space" ? "space-art" : "robotics-art"}`}>
                  <span>
                    {post.category.toUpperCase()} / {String(i + 2).padStart(3, "0")}
                  </span>
                  {post.style === "space" ? (
                    <div className="planet" />
                  ) : (
                    <div className="robot-shape">+</div>
                  )}
                </div>
                <div className="side-copy">
                  <span className="article-category">{post.category.toUpperCase()}</span>
                  <h3>{post.title}</h3>
                  <span className="article-time">{post.readTime.toUpperCase()}</span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

