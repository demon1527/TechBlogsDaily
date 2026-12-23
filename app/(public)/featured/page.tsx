import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import BackButton from "../../components/BackButton";
import FeaturedSection from "../../components/FeaturedSection";
import AdSlot from "../../components/AdSlot";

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
      <section className="page-hero">
        <BackButton />
        <span className="section-label">HANDPICKED FOR YOU</span>
        <h1>Stories worth your time.</h1>
        <p>The pieces our editors think you should read first.</p>
      </section>

      <FeaturedSection heading={false} />

      <div className="ad-wrap">
        <AdSlot name="featured-bottom" height={120} />
      </div>
    </main>
  );
}

