import type { Metadata } from "next";
import BackButton from "../../components/BackButton";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description: "TechBlogsDaily covers technology, science, engineering and innovation in plain language.",
};

export default function About() {
  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">ABOUT US</span>
        <h1>Technology, explained clearly.</h1>
        <p>TechBlogsDaily is an independent publication about the ideas shaping tomorrow.</p>
      </section>

      <div className="prose page-prose">
        <h2>What we cover</h2>
        <p>
          We write about artificial intelligence, space, engineering, science,
          gadgets and the wider world of innovation. Every story aims to
          explain what is happening and why it matters, without jargon.
        </p>

        <h2>How we work</h2>
        <p>
          Our stories are written by people, checked against reliable sources
          and updated when new facts appear. If we get something wrong, we
          correct it and say so.
        </p>

        <h2>Advertising</h2>
        <p>
          TechBlogsDaily is supported by advertising. Ads are clearly separated from
          our stories and never change what we write.
        </p>

        <h2>Get in touch</h2>
        <p>
          Questions, corrections or story ideas? Visit our{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      </div>
    </main>
  );
}

