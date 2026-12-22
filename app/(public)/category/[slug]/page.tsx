import type { Metadata } from "next";
import BackButton from "../../../components/BackButton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getCategory, getPostsByCategory } from "../../../lib/posts";
import PostCard from "../../../components/PostCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: `Stories about ${category.name.toLowerCase()} on TechBlogsDaily.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const items = getPostsByCategory(category.name);

  return (
    <main>
      <section className="page-hero">
        <BackButton />
        <span className="section-label">CATEGORY</span>
        <h1>{category.name}</h1>
        <p>
          {items.length > 0
            ? `${items.length} ${items.length === 1 ? "story" : "stories"} in this topic.`
            : "No stories in this topic yet. Check back soon."}
        </p>
      </section>

      <section className="latest-section list-section">
        {items.length > 0 ? (
          <div className="latest-grid">
            {items.map((post, i) => (
              <PostCard post={post} index={i} key={post.slug} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Nothing here yet. Browse the other topics instead.</p>
            <div className="category-list">
              {categories
                .filter((c) => c.slug !== category.slug)
                .map((c) => (
                  <Link href={`/category/${c.slug}`} key={c.slug}>
                    {c.name} <span>â†—</span>
                  </Link>
                ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

