"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdminData } from "../../../lib/admin-data";

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { articles } = useAdminData();
  const article = articles.find((a) => a.id === id);

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ARTICLES</p>
          <h1>{article ? "Edit post" : "Article not found"}</h1>
          <p>
            {article
              ? article.title
              : "This article does not exist, or it was deleted."}
          </p>
        </div>
      </header>

      <section className="tp-admin-card tp-coming">
        <p>
          {article
            ? "The article editor is coming in the next batch."
            : "Head back to the list to pick another article."}
        </p>
        <Link href="/admin/articles" className="tp-btn">
          Back to articles
        </Link>
      </section>
    </>
  );
}
