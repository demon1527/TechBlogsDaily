import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../../components/PageHero";
import { SITE_URL } from "../../lib/site";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Discover how TechBlogsDaily makes technology, science and innovation easier to explore.",
  alternates: { canonical: SITE_URL + "/features" },
  openGraph: {
    title: "Features | TechBlogsDaily",
    description:
      "Discover how TechBlogsDaily makes technology, science and innovation easier to explore.",
    url: SITE_URL + "/features",
    type: "website",
  },
};

const features = [
  {
    number: "01",
    title: "Focused technology coverage",
    description:
      "Explore stories about artificial intelligence, engineering, gadgets, space, science and the ideas changing everyday life.",
  },
  {
    number: "02",
    title: "Readable, useful stories",
    description:
      "Find clear introductions, useful context and concise explanations without having to dig through unrelated topics.",
  },
  {
    number: "03",
    title: "Topic-first discovery",
    description:
      "Browse by subject, discover related stories and follow the areas of technology and science that interest you.",
  },
];

export default function FeaturesPage() {
  return (
    <main>
      <PageHero
        eyebrow="WHAT WE OFFER"
        title="Explore what makes us different."
        description="A focused place to discover technology, science and innovation."
        adName="features-hero"
      />

      <section className="features-page-section">
        <div className="features-page-grid">
          {features.map((feature) => (
            <article className="features-page-card" key={feature.number}>
              <span>{feature.number}</span>
              <h2>{feature.title}</h2>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>

        <div className="features-page-cta">
          <div>
            <span className="section-label">START EXPLORING</span>
            <h2>Find your next story.</h2>
          </div>
          <div>
            <Link href="/blog" className="primary-button">
              Browse Blogs <span aria-hidden="true">&#8599;</span>
            </Link>
            <Link href="/categories" className="secondary-button">
              Explore Topics
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
