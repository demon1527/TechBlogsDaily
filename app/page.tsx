const articles = [
  {
    category: "ARTIFICIAL INTELLIGENCE",
    title: "The AI Revolution Is Changing Everything Around Us",
    description:
      "From intelligent machines to everyday applications, explore the technology reshaping our world.",
    time: "6 MIN READ",
    style: "ai",
    number: "01",
  },
  {
    category: "SPACE",
    title: "Humanity's Next Chapter Beyond Earth",
    description:
      "Discover the missions, discoveries and innovations pushing the boundaries of space exploration.",
    time: "8 MIN READ",
    style: "space",
    number: "02",
  },
  {
    category: "ENGINEERING",
    title: "Engineering the Machines of Tomorrow",
    description:
      "A closer look at the groundbreaking technologies transforming modern engineering.",
    time: "5 MIN READ",
    style: "engineering",
    number: "03",
  },
];

const categories = [
  "Artificial Intelligence",
  "Technology",
  "Science",
  "Engineering",
  "Space",
  "Innovation",
  "Gadgets",
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function Header() {
  return (
    <>
      <div className="announcement">
        <span>TECHNOLOGY. SCIENCE. INNOVATION.</span>
        <span className="announcement-right">EXPLORE WHAT'S NEXT ↗</span>
      </div>

      <header className="site-header">
        <a href="/" className="brand" aria-label="TechPulse homepage">
          <span className="brand-icon">TP</span>
          <span className="brand-name">Tech<span>Pulse</span></span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="#latest">Latest</a>
          <a href="#categories">Categories</a>
          <a href="#featured">Featured</a>
        </nav>

        <a href="#latest" className="header-button">
          Explore Stories <Arrow />
        </a>
      </header>
    </>
  );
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
          <a href="#latest" className="primary-button">
            Discover Stories <Arrow />
          </a>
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
        <div className="visual-core">
          <span>TP</span>
        </div>

        <div className="visual-caption">
          <div>
            <span className="caption-label">THE WORLD OF TOMORROW</span>
            <h2>Beyond<br />Imagination.</h2>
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
          <a href="#latest" key={category}>
            {category} <span>↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function FeaturedSection() {
  return (
    <section className="featured-section" id="featured">
      <div className="section-heading">
        <div>
          <span className="section-label">HANDPICKED FOR YOU</span>
          <h2>Stories worth <span>your time.</span></h2>
        </div>
        <a href="#latest" className="text-link">
          EXPLORE ALL STORIES ↗
        </a>
      </div>

      <div className="featured-grid">
        <article className="featured-main">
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
            <span className="article-category">ARTIFICIAL INTELLIGENCE</span>
            <h3>Artificial Intelligence: The Technology Redefining Our Future</h3>
            <p>
              Explore how intelligent systems are transforming industries,
              challenging conventional thinking and opening new possibilities.
            </p>
            <div className="article-meta">
              <span>TECHPULSE EDITORIAL</span>
              <span>8 MIN READ</span>
            </div>
          </div>
        </article>

        <div className="featured-side">
          <article className="side-story">
            <div className="side-art space-art">
              <span>SPACE / 002</span>
              <div className="planet" />
            </div>
            <div className="side-copy">
              <span className="article-category">SPACE & EXPLORATION</span>
              <h3>Exploring the Universe Beyond Our Planet</h3>
              <span className="article-time">6 MIN READ</span>
            </div>
          </article>

          <article className="side-story">
            <div className="side-art robotics-art">
              <span>ENGINEERING / 003</span>
              <div className="robot-shape">+</div>
            </div>
            <div className="side-copy">
              <span className="article-category">ENGINEERING</span>
              <h3>Building a Smarter, More Connected World</h3>
              <span className="article-time">5 MIN READ</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function LatestSection() {
  return (
    <section className="latest-section" id="latest">
      <div className="section-heading">
        <div>
          <span className="section-label">WHAT'S HAPPENING</span>
          <h2>The latest <span>pulse.</span></h2>
        </div>
        <span className="latest-indicator">
          <span className="live-dot" /> LATEST UPDATES
        </span>
      </div>

      <div className="latest-grid">
        {articles.map((article) => (
          <article className="latest-card" key={article.number}>
            <div className={`latest-art ${article.style}`}>
              <span className="art-number">{article.number} / TECHPULSE</span>
              <span className="latest-art-symbol">
                {article.style === "ai"
                  ? "AI"
                  : article.style === "space"
                    ? "✳"
                    : "⌘"}
              </span>
              <span className="art-label">DISCOVER MORE ↗</span>
            </div>

            <div className="latest-card-copy">
              <span className="article-category">{article.category}</span>
              <h3>{article.title}</h3>
              <p>{article.description}</p>
              <div className="article-meta">
                <span>TECHPULSE</span>
                <span>{article.time}</span>
              </div>
            </div>
          </article>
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
        <h2>Stay ahead of<br />what's <span>next.</span></h2>
        <p>
          The latest discoveries, ideas and technology stories.
          All in one place.
        </p>
      </div>

      <a href="#latest" className="newsletter-button">
        EXPLORE THE LATEST <Arrow />
      </a>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <a href="/" className="brand footer-brand">
            <span className="brand-icon">TP</span>
            <span className="brand-name">Tech<span>Pulse</span></span>
          </a>
          <p className="footer-description">
            Exploring the ideas and innovations shaping our world.
          </p>
        </div>

        <div className="footer-links">
          <span>EXPLORE</span>
          <a href="#latest">Latest Stories</a>
          <a href="#categories">Categories</a>
          <a href="#featured">Featured</a>
        </div>

        <div className="footer-links">
          <span>TECHPULSE</span>
          <a href="/about">About Us</a>
          <a href="/contact">Contact</a>
          <a href="/privacy-policy">Privacy Policy</a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TECHPULSE. ALL RIGHTS RESERVED.</span>
        <span>BUILT FOR THE CURIOUS. ↗</span>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <CategoryBar />
      <FeaturedSection />
      <LatestSection />
      <Newsletter />
      <Footer />
    </main>
  );
}