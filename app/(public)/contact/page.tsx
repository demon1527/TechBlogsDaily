import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import ContactEmail from "../../components/ContactEmail";
import PageHero from "../../components/PageHero";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the TechBlogsDaily team for questions, corrections or story ideas.",
  alternates: { canonical: SITE_URL + "/contact" },
  openGraph: {
    title: "Contact | TechBlogsDaily",
    description: "Contact the TechBlogsDaily team for questions, corrections or story ideas.",
    url: SITE_URL + "/contact",
    type: "website",
  },
};

export default function Contact() {
  return (
    <main>
      <PageHero
        eyebrow="CONTACT"
        title="Talk to the team."
        description="Questions, corrections, partnerships or story ideas are all welcome."
        adName="contact-hero"
      />

      <div className="prose page-prose">
        <h2>Email us</h2>
        <p>
          <ContactEmail />
        </p>
        <p>We read every message and aim to reply within a few working days.</p>

        <h2>Submit an article</h2>
        <p>
          Interested in publishing your work with us? Use our{" "}
          <a className="inline-link" href="/submit-article">article submission application</a>
          . Our team will review it and contact you about availability and pricing.
        </p>

        <h2>Corrections</h2>
        <p>
          If you spot a mistake in a story, send us the link and what should
          change. We will review it and update the story if needed.
        </p>
      </div>
    </main>
  );
}

