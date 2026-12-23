"use client";

import { useState } from "react";
import { collection, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase/firestore";
import { posts } from "../../lib/posts";
import { migrateDefaultCategories } from "../../lib/firebase/categories";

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
        const id = \`legacy-\${post.slug}\`;
        const articleRef = doc(db, "articles", id);
        const existing = await getDoc(articleRef);

        if (existing.exists()) {
          skipped++;
          continue;
        }

        const publishedDate = new Date(\`\${post.date}T12:00:00\`);

        const content = post.body
          .map((paragraph) => {
            const escaped = paragraph
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;");

            return \`<p>\${escaped}</p>\`;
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
        \`Article migration complete: \${migrated} migrated, \${skipped} already existed.\`,
      );
    } catch (error) {
      console.error(error);
      setMessage("Article migration failed. Check the browser console.");
    } finally {
      setLoading(false);
    }
  }

  async function migrateCategories() {
    setLoading(true);
    setMessage("");

    try {
      const migrated = await migrateDefaultCategories();
      setMessage(
        migrated > 0
          ? \`Topic migration complete: \${migrated} default topics added.\`
          : "No topics needed migration. Existing topics were left unchanged.",
      );
    } catch (error) {
      console.error(error);
      setMessage("Topic migration failed. Check the browser console.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>Content migration</h1>

      <section style={{ marginBottom: "32px" }}>
        <h2>Sample article migration</h2>
        <p>
          This migrates the six legacy sample articles into Firestore.
          Existing articles with matching migration IDs will be skipped.
        </p>
        <button
          type="button"
          className="tp-btn"
          onClick={migrateArticles}
          disabled={loading}
        >
          {loading ? "Working..." : "Migrate Sample Articles"}
        </button>
      </section>

      <section>
        <h2>Default topic migration</h2>
        <p>
          Run this once when setting up the site to add the original default
          topics. It will not overwrite existing topics or re-add topics later
          deleted by an administrator.
        </p>
        <button
          type="button"
          className="tp-btn"
          onClick={migrateCategories}
          disabled={loading}
        >
          {loading ? "Working..." : "Migrate Default Topics"}
        </button>
      </section>

      {message && <p role="status" style={{ marginTop: "20px" }}>{message}</p>}
    </main>
  );
}
