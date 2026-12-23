import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import Link from "next/link";
import BackButton from "../../components/BackButton";
import TopicChips from "../../components/TopicChips";
import { CONTACT_EMAIL } from "../../lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "TechBlogsDaily is a professional platform for tech and science news, written to be reliable, insightful and easy to read.",
  alternates: { canonical: SITE_URL + "/about" },
  openGraph: {
    title: "About Us | TechBlogsDaily",
    description: "TechBlogsDaily is a professional platform for tech and science news, written to be reliable, insightful and easy to read.",
    url: SITE_URL + "/about",
    type: "website",
  },
};

export default function About() {
  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">ABOUT US</span>
        <h1>Welcome to TechBlogsDaily</h1>
        <p>Tech and science news you can rely on.</p>
      </section>

      <div className="prose page-prose">
        <p>
          Hello! TechBlogsDaily is a professional platform where we provide
          interesting and valuable content focused on <strong>tech and science news</strong>.
          We are committed to delivering high-quality, reliable and insightful
          information. Our goal is to turn our passion for tech and science news
          into a thriving online resource.
        </p>

        <p>
          We will continue to post valuable and knowledgeable content on our
          website for all of you. Your love and support mean a lot to us.
        </p>

        <p>
          We are dedicated to providing you with the very best insights and
          knowledge related to tech and science news. We hope you find
          everything on TechBlogsDaily helpful, as we love sharing it with you.
        </p>

        <h2>What we cover</h2>
        <TopicChips />

        <h2>Get in touch</h2>
        <p>
          For any inquiries or further information, please feel free to contact
          us by email at{" "}
          <a className="inline-link" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          , or visit our <Link className="inline-link" href="/contact">contact page</Link>.
        </p>

        <p>
          <strong>Thank you for visiting TechBlogsDaily!</strong>
        </p>
      </div>
    </main>
  );
}
