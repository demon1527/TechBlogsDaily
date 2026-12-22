import Link from "next/link";
import { posts } from ".././lib/posts";
import PostCard from ".././components/PostCard";
import AdSlot from ".././components/AdSlot";
import NewsletterForm from ".././components/NewsletterForm";

function Arrow() {
  return <span aria-hidden="true">&#8599;</span>;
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
          <Link href="/categories" className="secondary-button">
            Explore Topics
          </Link>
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
                TECHBLOGSDAILY &#8226; TECHNOLOGY &#8226; SCIENCE &#8226; INNOVATION &#8226; THE FUTURE &#8226;
              </textPath>
            </text>
          </svg>
          <span className="orbit-track track-one" />
          <span className="orbit-track track-two" />
          <img
            className="hero-logo"
            src="/branding/tbd-icon-transparent.png"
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
          <span className="visual-arrow">&#8599;</span>
        </div>
      </div>
    </section>
  );
}

function LatestSection() {
  const latest = posts.slice(0, 6);
  return (
    <section className="latest-section" id="latest">
      <div className="section-heading">
        <div>
          <span className="section-label">WHAT'S HAPPENING</span>
          <h2>
            The latest <span>blogs.</span>
          </h2>
        </div>
        <Link href="/blog" className="latest-indicator">
          <span className="live-dot" /> ALL STORIES &#8599;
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
      <div className="ad-wrap">
        <AdSlot name="home-mid" height={120} />
      </div>
      <LatestSection />
      <Newsletter />
    </main>
  );
}





