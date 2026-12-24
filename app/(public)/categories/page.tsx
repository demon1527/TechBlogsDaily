import type { Metadata } from "next";
import BackButton from "../../components/BackButton";
import TopicGrid from "../../components/TopicGrid";
import AdSlot from "../../components/AdSlot";

export const metadata: Metadata = {
  title: "Topics",
  description: "Browse TechBlogsDaily by topic: AI, space, engineering, science, gadgets and more.",
};

export default function Categories() {
  return (
    <main className="themed-page">
      <section className="page-hero categories-hero">
        <BackButton />
        <span className="section-label">EXPLORE TOPICS</span>
        <h1>Pick a topic.</h1>
        <p>Every story on TechBlogsDaily lives in one of these topics.</p>
      </section>
      <div className="ad-wrap categories-top-ad"><AdSlot name="categories-top" height={120} /></div>
      <section className="topic-section"><TopicGrid /></section>
    </main>
  );
}
