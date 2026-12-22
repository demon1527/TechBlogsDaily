"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { posts, formatDate } from "../../lib/posts";

type Filter = "All posts" | "Published" | "Drafts" | "Scheduled";

export default function AdminArticlesPage() {
  const [activeFilter, setActiveFilter] = useState<Filter>("All posts");
  const [search, setSearch] = useState("");

  // These sample articles are currently displayed publicly.
  // They are therefore treated as published.
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All posts" || activeFilter === "Published";

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  const filters: { label: Filter; count: number }[] = [
    { label: "All posts", count: posts.length },
    { label: "Published", count: posts.length },
    { label: "Drafts", count: 0 },
    { label: "Scheduled", count: 0 },
  ];

  return (
    <>
      <header className="tp-admin-heading tp-posts-heading">
        <div>
          <p className="tp-admin-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Posts</h1>
          <p>Create, edit and manage your articles.</p>
        </div>

        <Link href="/admin/articles/new" className="tp-post-new-button">
          <span>+</span> New post
        </Link>
      </header>

      <section className="tp-posts-workspace">
        <div className="tp-posts-top">
          <div className="tp-posts-filters">
            {filters.map((filter) => (
              <button
                key={filter.label}
                type="button"
                className={activeFilter === filter.label ? "active" : ""}
                onClick={() => setActiveFilter(filter.label)}
              >
                {filter.label}
                <span>{filter.count}</span>
              </button>
            ))}
          </div>

          <div className="tp-posts-search">
            <span aria-hidden="true">?</span>
            <input
              type="search"
              placeholder="Search posts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search posts"
            />
          </div>
        </div>

        <div className="tp-posts-table-wrap">
          <table className="tp-posts-table">
            <thead>
              <tr>
                <th>ARTICLE</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>DATE</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredPosts.map((post) => (
                <tr key={post.slug}>
                  <td>
                    <div className="tp-post-article">
                      <div className={`tp-post-thumbnail ${post.style}`}>
                        <span>
                          {post.style === "ai"
                            ? "AI"
                            : post.style === "space"
                              ? "?"
                              : "?"}
                        </span>
                      </div>

                      <div className="tp-post-title">
                        <strong>{post.title}</strong>
                        <small>{post.description}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="tp-post-category">{post.category}</span>
                  </td>

                  <td>
                    <span className="tp-post-status published">
                      <span></span> Published
                    </span>
                  </td>

                  <td className="tp-post-date">{formatDate(post.date)}</td>

                  <td>
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="tp-post-view"
                      aria-label={`View ${post.title}`}
                    >
                      ?
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPosts.length === 0 && (
            <div className="tp-posts-empty">
              <span>?</span>
              <h3>No posts found</h3>
              <p>Try another search term.</p>
            </div>
          )}
        </div>

        <div className="tp-posts-footer">
          Showing {filteredPosts.length} of {posts.length} articles
        </div>
      </section>
    </>
  );
}
