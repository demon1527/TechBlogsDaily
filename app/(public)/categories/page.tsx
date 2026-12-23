import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";

import BackButton from "../../components/BackButton";
import TopicGrid from "../../components/TopicGrid";
import AdSlot from "../../components/AdSlot";

export const metadata: Metadata = {
  title: "Topics",
  description:
    "Browse TechBlogsDaily by topic: AI, space, engineering, science, gadgets and more.",
  alternates: { canonical: SITE_URL + "/categories" },
  openGraph: {
    title: "Topics | TechBlogsDaily",
    description: "Browse TechBlogsDaily by topic: AI, space, engineering, science, gadgets and more.",
    url: SITE_URL + "/categories",
    type: "website",
  },
};

export default function Categories() {
  return (
    <main>
      <section className="page-hero categories-hero">
        <div className="categories-hero-layout">
          <div className="categories-hero-copy">
            <BackButton />

            <span className="section-label">
              EXPLORE TOPICS
            </span>

            <h1>Pick a topic.</h1>

            <p>
              Every story on TechBlogsDaily lives in one of these topics.
            </p>
          </div>

          <div className="categories-hero-ad">
            <AdSlot
              name="categories-hero"
              height={250}
            />
          </div>
        </div>
      </section>

      <section className="topic-section">
        <TopicGrid />
      </section>
    </main>
  );
}