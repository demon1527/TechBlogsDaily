import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import PageHero from "../../components/PageHero";
import FeaturedSection from "../../components/FeaturedSection";

export const metadata: Metadata = {
  title: "Featured",
  description:
    "Handpicked TechBlogsDaily stories worth your time.",
  alternates: { canonical: SITE_URL + "/featured" },
  openGraph: {
    title: "Featured | TechBlogsDaily",
    description: "Handpicked TechBlogsDaily stories worth your time.",
    url: SITE_URL + "/featured",
    type: "website",
  },
};

export default function Featured() {
  return (
    <main>
      <PageHero
        eyebrow="HANDPICKED FOR YOU"
        title="Stories worth your time."
        description="The pieces our editors think you should read first."
        adName="featured-top"
      />

      <FeaturedSection heading={false} />

    </main>
  );
}

