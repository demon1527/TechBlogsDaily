"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteNewsletterSubscriber,
  subscribeToNewsletterSubscribers,
  updateNewsletterStatus,
  type NewsletterSubscriber,
  type NewsletterStatus,
} from "../../lib/firebase/newsletter";
import { formatAdminDate } from "../../lib/admin-data";

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | NewsletterStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToNewsletterSubscribers(
      (items) => {
        setSubscribers(items);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Newsletter subscribers failed to load:", err);
        setError("Unable to load subscribers.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const visibleSubscribers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return subscribers.filter((subscriber) => {
      const matchesStatus = filter === "all" || subscriber.status === filter;
      const matchesSearch =
        !term || subscriber.email.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [subscribers, search, filter]);

  async function changeStatus(
    subscriber: NewsletterSubscriber,
    status: NewsletterStatus,
  ) {
    setBusyId(subscriber.id);
    setError("");

    try {
      await updateNewsletterStatus(subscriber.id, status);
    } catch (err) {
      console.error("Subscriber status update failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to update subscriber.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeSubscriber(subscriber: NewsletterSubscriber) {
    const confirmed = window.confirm(
      "Permanently delete " + subscriber.email + " from the subscriber list?",
    );

    if (!confirmed) return;

    setBusyId(subscriber.id);
    setError("");

    try {
      await deleteNewsletterSubscriber(subscriber.id);
    } catch (err) {
      console.error("Subscriber deletion failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete subscriber.",
      );
    } finally {
      setBusyId(null);
    }
  }

  function exportCsv() {
    const rows = [
      ["Email", "Status", "Subscribed"],
      ...visibleSubscribers.map((subscriber) => [
        subscriber.email,
        subscriber.status,
        subscriber.createdAt?.toISOString() ?? "",
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\\r\\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "techblogsdaily-subscribers.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  const activeCount = subscribers.filter(
    (subscriber) => subscriber.status === "active",
  ).length;

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">AUDIENCE</p>
          <h1>Newsletter</h1>
          <p>Manage people who have subscribed to TechBlogsDaily updates.</p>
        </div>
        <button type="button" className="tp-post-new-button" onClick={exportCsv} disabled={visibleSubscribers.length === 0}>
          Export CSV <span aria-hidden="true">↓</span>
        </button>
      </header>

      <section className="tp-admin-card tp-admin-recent">
        <div className="tp-newsletter-summary">
          <div>
            <span>ACTIVE SUBSCRIBERS</span>
            <strong>{activeCount.toLocaleString()}</strong>
          </div>
          <div>
            <span>TOTAL ADDRESSES</span>
            <strong>{subscribers.length.toLocaleString()}</strong>
          </div>
        </div>

        <p className="tp-admin-note">
          Signup addresses are stored in Firestore. Newsletter email delivery
          and campaign sending are not connected to an email platform yet.
        </p>

        <div className="tp-newsletter-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search email addresses..."
            aria-label="Search subscribers"
          />

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as "all" | NewsletterStatus)
            }
            aria-label="Filter subscriber status"
          >
            <option value="all">All subscribers</option>
            <option value="active">Active</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>

        {error && (
          <p className="tp-admin-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading subscribers...</p>
        ) : visibleSubscribers.length === 0 ? (
          <p>No subscribers found for this filter.</p>
        ) : (
          <div className="tp-admin-table-wrap">
            <table className="tp-admin-table">
              <thead>
                <tr>
                  <th>Email address</th>
                  <th>Status</th>
                  <th>Subscribed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleSubscribers.map((subscriber) => {
                  const busy = busyId === subscriber.id;

                  return (
                    <tr key={subscriber.id}>
                      <td><strong>{subscriber.email}</strong></td>
                      <td>
                        <span className={"tp-status-pill " + subscriber.status}>
                          {subscriber.status === "active" ? "Active" : "Unsubscribed"}
                        </span>
                      </td>
                      <td>{formatAdminDate(subscriber.createdAt?.toISOString() ?? "")}</td>
                      <td>
                        <div className="tp-article-actions">
                          <button
                            type="button"
                            className="tp-admin-view"
                            disabled={busy}
                            onClick={() =>
                              changeStatus(
                                subscriber,
                                subscriber.status === "active" ? "unsubscribed" : "active",
                              )
                            }
                          >
                            {busy
                              ? "Saving..."
                              : subscriber.status === "active"
                                ? "Unsubscribe"
                                : "Reactivate"}
                          </button>
                          <button
                            type="button"
                            className="tp-admin-delete"
                            disabled={busy}
                            onClick={() => removeSubscriber(subscriber)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="tp-admin-footnote">
          Showing up to 200 most recent subscriber records.
        </p>
      </section>
    </>
  );
}
