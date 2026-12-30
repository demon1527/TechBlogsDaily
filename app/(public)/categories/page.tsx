import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";

import PageHero from "../../components/PageHero";
import TopicGrid from "../../components/TopicGrid";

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
      <PageHero
        eyebrow="EXPLORE TOPICS"
        title="Pick a topic."
        description="Every story on TechBlogsDaily lives in one of these topics."
        adName="categories-hero"
      />

      <section className="topic-section">
        <TopicGrid />
      </section>
    </main>
  );
}