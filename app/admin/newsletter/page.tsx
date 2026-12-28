"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteNewsletterSubscriber,
  subscribeToNewsletterSubscribers,
  type NewsletterSubscriber,
} from "../../lib/firebase/subscribers";

function formatDate(date: Date | null) {
  if (!date) return "Just now";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function NewsletterAdminPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    return subscribeToNewsletterSubscribers(
      (items) => {
        setSubscribers(items);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Could not load newsletter subscribers:", err);
        setError("Subscribers could not be loaded. Check your connection and Firestore rules.");
        setLoading(false);
      },
    );
  }, []);

  const activeCount = subscribers.filter((item) => item.status === "active").length;
  const filteredSubscribers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return subscribers;
    return subscribers.filter((item) => item.email.toLowerCase().includes(term));
  }, [subscribers, search]);

  async function handleRemove(subscriber: NewsletterSubscriber) {
    if (!window.confirm(`Remove ${subscriber.email} from the newsletter list?`)) return;
    setRemoving(subscriber.id);
    setError("");
    try {
      await deleteNewsletterSubscriber(subscriber.id);
    } catch (err) {
      console.error("Could not remove subscriber:", err);
      setError("That subscriber could not be removed. Please try again.");
    } finally {
      setRemoving(null);
    }
  }

  function exportCsv() {
    const rows = [
      ["Email", "Status", "Subscribed"],
      ...filteredSubscribers.map((item) => [
        item.email,
        item.status,
        formatDate(item.createdAt),
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "techblogsdaily-subscribers.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">AUDIENCE</p>
          <h1>Newsletter</h1>
          <p>Manage the people who asked to receive TechBlogsDaily updates.</p>
        </div>
        <button type="button" className="tp-post-new-button" onClick={exportCsv} disabled={filteredSubscribers.length === 0}>
          Export CSV <span aria-hidden="true">↓</span>
        </button>
      </header>

      <section className="tp-admin-stats tp-newsletter-stats" aria-label="Newsletter statistics">
        <article className="tp-admin-card tp-stat">
          <p><span className="tp-stat-dot published" aria-hidden="true" /> Active subscribers</p>
          <strong>{activeCount}</strong>
        </article>
        <article className="tp-admin-card tp-stat">
          <p><span className="tp-stat-dot" aria-hidden="true" /> Matching results</p>
          <strong>{filteredSubscribers.length}</strong>
        </article>
      </section>

      <section className="tp-admin-card tp-admin-recent tp-newsletter-workspace">
        <div className="tp-newsletter-toolbar">
          <div>
            <h2>Subscribers</h2>
            <p>Email addresses collected from the website subscription form.</p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search email addresses..."
            aria-label="Search subscribers"
          />
        </div>

        {error && <p className="tp-newsletter-error" role="alert">{error}</p>}
        {loading ? (
          <p className="tp-card-empty">Loading subscribers...</p>
        ) : filteredSubscribers.length === 0 ? (
          <div className="tp-posts-empty">
            <span aria-hidden="true">✉</span>
            <h3>{subscribers.length === 0 ? "No subscribers yet" : "No matching subscribers"}</h3>
            <p>{subscribers.length === 0 ? "New sign-ups from the website will appear here." : "Try a different email search."}</p>
          </div>
        ) : (
          <div className="tp-posts-table-wrap">
            <table className="tp-posts-table tp-subscribers-table">
              <thead>
                <tr><th>EMAIL ADDRESS</th><th>STATUS</th><th>DATE ADDED</th><th>ACTION</th></tr>
              </thead>
              <tbody>
                {filteredSubscribers.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td>{subscriber.email}</td>
                    <td><span className="tp-status-pill published"><i aria-hidden="true" />{subscriber.status}</span></td>
                    <td className="tp-post-date">{formatDate(subscriber.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="tp-btn danger tp-subscriber-remove"
                        disabled={removing === subscriber.id}
                        onClick={() => handleRemove(subscriber)}
                      >
                        {removing === subscriber.id ? "Removing..." : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="tp-posts-footer">Subscriber addresses are private and visible only to administrators.</div>
      </section>
    </>
  );
}
