"use client";

import { useState } from "react";
import { collection, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase/firestore";
import { posts } from "../../lib/posts";

export default function MigrateArticlesPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function migrateArticles() {
    setLoading(true);
    setMessage("");

    try {
      let migrated = 0;
      let skipped = 0;

      for (const post of posts) {
        const id = `legacy-${post.slug}`;
        const articleRef = doc(db, "articles", id);
        const existing = await getDoc(articleRef);

        if (existing.exists()) {
          skipped++;
          continue;
        }

        const publishedDate = new Date(`${post.date}T12:00:00`);

        const content = post.body
          .map((paragraph) => {
            const escaped = paragraph
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;");

            return `<p>${escaped}</p>`;
          })
          .join("");

        await setDoc(articleRef, {
          title: post.title,
          slug: post.slug,
          description: post.description,
          content,
          category: post.category,
          imageUrl: "",
          status: "published",
          author: "TechBlogsDaily Editorial",
          createdAt: publishedDate,
          updatedAt: publishedDate,
          publishedAt: publishedDate,
          scheduledAt: null,
          featured: post.featured ?? false,
          readTime: post.readTime,
          style: post.style,
          legacy: true,
        });

        migrated++;
      }

      setMessage(
        `Migration complete! ${migrated} migrated, ${skipped} already existed.`
      );
    } catch (error) {
      console.error(error);
      setMessage("Migration failed. Check the browser console.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>Sample Article Migration</h1>

      <p>
        This will migrate the six existing sample articles into Firestore.
        Existing articles with matching migration IDs will be skipped.
      </p>

      <button
        type="button"
        className="tp-btn"
        onClick={migrateArticles}
        disabled={loading}
      >
        {loading ? "Migrating..." : "Migrate Sample Articles"}
      </button>

      {message && <p style={{ marginTop: "20px" }}>{message}</p>}
    </main>
  );
}