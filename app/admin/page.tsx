"use client";

import Link from "next/link";
import {
  useAdminDashboardData,
  dateCaption,
  formatAdminDate,
  STATUS_LABEL,
} from "../lib/admin-data";

export default function AdminDashboard() {
  const { stats, recent, activity, loading, error } = useAdminDashboardData();

  const statCards = [
    { label: "Total Articles", value: stats.total, icon: "▤", tone: "yellow" },
    { label: "Published", value: stats.published, icon: "↗", tone: "green" },
    { label: "Drafts", value: stats.draft, icon: "✎", tone: "blue" },
    { label: "Scheduled", value: stats.scheduled, icon: "◷", tone: "purple" },
  ];

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>Welcome back. Here is what is happening with your publication.</p>
        </div>

        <Link href="/admin/articles/new" className="tp-btn">
          + New Article
        </Link>
      </header>

      {error && (
        <p role="alert" className="tp-admin-error">
          {error}
        </p>
      )}

      <section className="tp-admin-stats">
        {statCards.map((stat) => (
          <div className="tp-admin-stat" key={stat.label}>
            <div className="tp-admin-stat-top">
              <span>{stat.label}</span>
              <span className={`tp-admin-stat-icon ${stat.tone}`}>
                {stat.icon}
              </span>
            </div>

            <strong>{loading ? "—" : stat.value.toLocaleString()}</strong>
            <small>Current Firestore count</small>
          </div>
        ))}
      </section>

      <section className="tp-admin-card tp-admin-recent">
        <div className="tp-admin-card-head">
          <div>
            <p className="tp-admin-eyebrow">CONTENT</p>
            <h2>Recent Articles</h2>
          </div>

          <Link href="/admin/articles" className="tp-admin-view">
            View all →
          </Link>
        </div>

        {loading ? (
          <p>Loading recent articles...</p>
        ) : recent.length === 0 ? (
          <p>No articles yet. Create your first article to get started.</p>
        ) : (
          <div className="tp-admin-table-wrap">
            <table className="tp-admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {recent.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <strong>{article.title}</strong>
                      <small>{article.author || "No author"}</small>
                    </td>
                    <td>{article.category}</td>
                    <td>
                      <span className={`tp-status ${article.status}`}>
                        {STATUS_LABEL[article.status]}
                      </span>
                    </td>
                    <td>{formatAdminDate(article.date)}</td>
                    <td>
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="tp-admin-view"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="tp-admin-card tp-admin-recent" style={{ marginTop: "22px" }}>
        <div className="tp-admin-card-head">
          <div>
            <p className="tp-admin-eyebrow">AUDIT TRAIL</p>
            <h2>Recent Activity</h2>
          </div>
        </div>

        {activity.length === 0 ? (
          <p>No administrator activity recorded yet.</p>
        ) : (
          <div className="tp-activity-list">
            {activity.map((item) => (
              <div className="tp-activity-item" key={item.id}>
                <span className="tp-activity-dot" />
                <div>
                  <strong>{item.text}</strong>
                  <small>{formatAdminDate(item.date)}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
