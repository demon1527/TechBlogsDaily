"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  STATUS_LABEL,
  formatAdminDate,
  useAdminData,
} from "../lib/admin-data";
import { ArticleThumb, IconArrow, IconFile, IconFolder, IconPlus } from "./icons";

function greetingFor(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function AdminDashboard() {
  const { articles, activity } = useAdminData();

  // Time of day is read in the browser so it matches the admin's own clock.
  const [greeting, setGreeting] = useState("Welcome back");
  useEffect(() => {
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  const counts = useMemo(
    () => ({
      total: articles.length,
      published: articles.filter((a) => a.status === "published").length,
      draft: articles.filter((a) => a.status === "draft").length,
      scheduled: articles.filter((a) => a.status === "scheduled").length,
    }),
    [articles],
  );

  const recent = useMemo(
    () =>
      [...articles]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 5),
    [articles],
  );

  const stats = [
    { label: "Total articles", value: counts.total, tone: "total" },
    { label: "Published", value: counts.published, tone: "published" },
    { label: "Drafts", value: counts.draft, tone: "draft" },
    { label: "Scheduled", value: counts.scheduled, tone: "scheduled" },
  ];

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">DASHBOARD</p>
          <h1>{greeting}, Admin.</h1>
          <p>Here is what is happening at TechBlogsDaily.</p>
        </div>
      </header>

      <p className="tp-admin-demo">Preview mode - sample data</p>

      <section className="tp-admin-stats" aria-label="Article statistics">
        {stats.map((stat) => (
          <article className="tp-admin-card tp-stat" key={stat.label}>
            <p>
              <span className={`tp-stat-dot ${stat.tone}`} aria-hidden="true" />
              {stat.label}
            </p>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>

      <div className="tp-dash-grid">
        <section className="tp-admin-card tp-dash-recent" aria-labelledby="recent-heading">
          <div className="tp-card-head">
            <h2 id="recent-heading">Recent articles</h2>
            <Link href="/admin/articles" className="tp-card-link">
              View all <IconArrow size={14} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="tp-card-empty">No articles yet. Create your first post.</p>
          ) : (
            <ul className="tp-recent-list">
              {recent.map((article) => (
                <li key={article.id}>
                  <Link href={`/admin/articles/${article.id}`} className="tp-recent-row">
                    <ArticleThumb style={article.style} />
                    <span className="tp-recent-text">
                      <strong>{article.title}</strong>
                      <small>
                        {article.category} &middot; {formatAdminDate(article.date)}
                      </small>
                    </span>
                    <span className={`tp-status-pill ${article.status}`}>
                      <i aria-hidden="true" />
                      {STATUS_LABEL[article.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="tp-dash-side">
          <section className="tp-admin-card" aria-labelledby="actions-heading">
            <div className="tp-card-head">
              <h2 id="actions-heading">Quick actions</h2>
            </div>
            <div className="tp-actions">
              <Link href="/admin/articles/new" className="tp-action primary">
                <IconPlus size={18} /> New Post
              </Link>
              <Link href="/admin/articles" className="tp-action">
                <IconFile size={18} /> Manage Articles
              </Link>
              <Link href="/admin/categories" className="tp-action">
                <IconFolder size={18} /> Manage Categories
              </Link>
            </div>
          </section>

          <section className="tp-admin-card" aria-labelledby="activity-heading">
            <div className="tp-card-head">
              <h2 id="activity-heading">Recent activity</h2>
            </div>
            {activity.length === 0 ? (
              <p className="tp-card-empty">Nothing yet.</p>
            ) : (
              <ul className="tp-activity">
                {activity.slice(0, 6).map((item) => (
                  <li key={item.id}>
                    <span className="tp-activity-dot" aria-hidden="true" />
                    <span>
                      {item.text}
                      <small>{formatAdminDate(item.date)}</small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
