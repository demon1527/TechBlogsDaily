import Link from "next/link";

export default function NewArticlePage() {
  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ARTICLES</p>
          <h1>New post</h1>
          <p>The article editor is coming in the next batch.</p>
        </div>
      </header>

      <section className="tp-admin-card tp-coming">
        <p>
          This is where you will write, schedule and publish articles with the
          rich-text editor.
        </p>
        <Link href="/admin/articles" className="tp-btn">
          Back to articles
        </Link>
      </section>
    </>
  );
}
