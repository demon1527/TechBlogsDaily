import type { Metadata } from "next";
import Link from "next/link";
import { categories, getPostsByCategory } from "../../lib/posts";
import BackButton from "../../components/BackButton";

export const metadata: Metadata = {
  title: "Topics",
  description: "Browse TechBlogsDaily by topic: AI, space, engineering, science, gadgets and more.",
};

export default function Categories() {
  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">EXPLORE TOPICS</span>
        <h1>Pick a topic.</h1>
        <p>Every story on TechBlogsDaily lives in one of these topics.</p>
      </section>

      <section className="topic-section">
        <div className="topic-grid">
          {categories.map((c) => {
            const count = getPostsByCategory(c.name).length;
            return (
              <Link href={`/category/${c.slug}`} className="topic-card" key={c.slug}>
                <span className="topic-name">{c.name}</span>
                <span className="topic-count">
                  {count === 0 ? "Coming soon" : `${count} ${count === 1 ? "story" : "stories"}`}
                </span>
                <span className="topic-arrow" aria-hidden="true">â†—</span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}

