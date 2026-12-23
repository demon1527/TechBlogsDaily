import type { Metadata } from "next";
import { SITE_URL } from "../../lib/site";
import { CONTACT_EMAIL } from "../../lib/site";
import BackButton from "../../components/BackButton";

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
      <section className="page-hero">
        <BackButton />
        <span className="section-label">CONTACT</span>
        <h1>Talk to the team.</h1>
        <p>Questions, corrections, partnerships or story ideas are all welcome.</p>
      </section>

      <div className="prose page-prose">
        <h2>Email us</h2>
        <p>
          <a className="inline-link" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <p>We read every message and aim to reply within a few working days.</p>

        <h2>Corrections</h2>
        <p>
          If you spot a mistake in a story, send us the link and what should
          change. We will review it and update the story if needed.
        </p>
      </div>
    </main>
  );
}

