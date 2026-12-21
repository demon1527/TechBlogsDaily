import Link from "next/link";
import { categories, posts } from "./lib/posts";
import PostCard from "./components/PostCard";
import AdSlot from "./components/AdSlot";
import NewsletterForm from "./components/NewsletterForm";

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <div className="eyebrow">
          <span className="live-dot" />
          THE FUTURE STARTS HERE
        </div>

        <h1>
          Technology is
          <br />
          moving <span>forward.</span>
          <br />
          Are you?
        </h1>

        <p className="hero-description">
          Discover the ideas, discoveries and innovations shaping
          tomorrow. Stay informed about the world that's being built
          around you.
        </p>

        <div className="hero-actions">
          <Link href="/blog" className="primary-button">
            Discover Stories <Arrow />
          </Link>
          <a href="#categories" className="secondary-button">
            Explore Topics
          </a>
        </div>

        <div className="hero-bottom">
          <span>TECHNOLOGY</span>
          <span>SCIENCE</span>
          <span>THE FUTURE</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="visual-top">
          <span>THE NEXT FRONTIER</span>
          <span>01 / 03</span>
        </div>

        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />

        <div className="logo-stage" aria-hidden="true">
          <svg className="ring-text" viewBox="0 0 300 300">
            <defs>
              <path id="ring-path" d="M150,150 m-128,0 a128,128 0 1,1 256,0 a128,128 0 1,1 -256,0" />
            </defs>
            <text>
              <textPath href="#ring-path" textLength="800" lengthAdjust="spacing">
                TECHPULSE • TECHNOLOGY • SCIENCE • INNOVATION • THE FUTURE •
              </textPath>
            </text>
          </svg>
          <span className="orbit-track track-one" />
          <span className="orbit-track track-two" />
          <img
            className="hero-logo"
            src="/logo.png"
            alt=""
            width={512}
            height={512}
          />
        </div>

        <div className="visual-caption">
          <div>
            <span className="caption-label">THE WORLD OF TOMORROW</span>
            <h2>
              Beyond
              <br />
              Imagination.
            </h2>
          </div>
          <span className="visual-arrow">↗</span>
        </div>
      </div>
    </section>
  );
}

function CategoryBar() {
  return (
    <section className="category-bar" id="categories">
      <div className="category-heading">EXPLORE TOPICS</div>
      <div className="category-list">
        {categories.map((category) => (
          <Link href={`/category/${category.slug}`} key={category.slug}>
            {category.name} <span>↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function FeaturedSection() {
  const [main, ...side] = posts.filter((p) => p.featured);
  if (!main) return null;

  return (
    <section className="featured-section" id="featured">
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
                <span>TECHPULSE EDITORIAL</span>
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

function LatestSection() {
  const latest = posts.filter((p) => !p.featured).slice(0, 6);
  return (
    <section className="latest-section" id="latest">
      <div className="section-heading">
        <div>
          <span className="section-label">WHAT'S HAPPENING</span>
          <h2>
            The latest <span>pulse.</span>
          </h2>
        </div>
        <Link href="/blog" className="latest-indicator">
          <span className="live-dot" /> ALL STORIES ↗
        </Link>
      </div>

      <div className="latest-grid">
        {latest.map((post, i) => (
          <PostCard post={post} index={i} key={post.slug} />
        ))}
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="newsletter">
      <div>
        <span className="section-label">STAY IN THE LOOP</span>
        <h2>
          Stay ahead of
          <br />
          what's <span>next.</span>
        </h2>
        <p>
          The latest discoveries, ideas and technology stories.
          All in one place.
        </p>
      </div>

      <NewsletterForm />
    </section>
  );
}

export default function Home() {
  // `symbols` is exported for card art; referenced here to keep imports tidy.
  return (
    <main>
      <Hero />
      <CategoryBar />
      <FeaturedSection />
      <div className="ad-wrap">
        <AdSlot name="home-mid" height={120} />
      </div>
      <LatestSection />
      <Newsletter />
    </main>
  );
}
