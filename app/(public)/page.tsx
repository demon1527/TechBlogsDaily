import Link from "next/link";
import HomeLatestSection from "../components/HomeLatestSection";
import AdSlot from "../components/AdSlot";
import NewsletterForm from "../components/NewsletterForm";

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

      <div className="hero-stage" aria-hidden="true">
        <span className="stage-glow" />

        <span className="orbit orbit-outer">
          <span className="orbit-ring" />
          <span className="orbit-dot" />
        </span>

        <span className="orbit orbit-inner">
          <span className="orbit-ring" />
          <span className="orbit-dot" />
        </span>

        <img
          className="stage-logo"
          src="/branding/tbd-icon-transparent.png"
          alt=""
          width={512}
          height={512}
        />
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
  return (
    <main>
      <Hero />

      <div className="ad-wrap">
        <AdSlot name="home-mid" height={120} />
      </div>

      <HomeLatestSection />

      <Newsletter />
    </main>
  );
}