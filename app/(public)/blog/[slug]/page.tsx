import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPost, posts, symbols, toSlug } from "../../../lib/posts";
import BackButton from "../../../components/BackButton";
import PostCard from "../../../components/PostCard";
import AdSlot from "../../../components/AdSlot";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Story not found" };
  return {
    title: post.title,
    description: post.description,
    openGraph: { title: post.title, description: post.description, type: "article" },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <main>
      <article className="post">
        <div className="post-top">
          <BackButton />
        </div>
        <header className="post-header">
          <Link href={`/category/${toSlug(post.category)}`} className="article-category">
            {post.category.toUpperCase()}
          </Link>
          <h1>{post.title}</h1>
          <p className="post-description">{post.description}</p>
          <div className="post-meta">
            <span>TechBlogsDaily Editorial</span>
            <span>{formatDate(post.date)}</span>
            <span>{post.readTime}</span>
          </div>
        </header>

        <div className={`post-art latest-art ${post.style}`}>
          <span className="latest-art-symbol">{symbols[post.style]}</span>
        </div>

        <div className="prose">
          {post.body.map((paragraph, i) => (
            <div key={i}>
              <p>{paragraph}</p>
              {i === 0 && <AdSlot name="post-in-article" height={250} />}
            </div>
          ))}
        </div>

        <Link href="/blog" className="back-link">
          â† Back to all stories
        </Link>
      </article>

      <section className="latest-section">
        <div className="section-heading">
          <div>
            <span className="section-label">KEEP READING</span>
            <h2>
              More <span>stories.</span>
            </h2>
          </div>
        </div>
        <div className="latest-grid">
          {related.map((p, i) => (
            <PostCard post={p} index={i} key={p.slug} />
          ))}
        </div>
      </section>
    </main>
  );
}

