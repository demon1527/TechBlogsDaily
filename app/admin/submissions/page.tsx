"use client";

import { useEffect, useMemo, useState } from "react";
import {
  deleteArticleSubmission,
  subscribeToArticleSubmissions,
  updateArticleSubmission,
  type ArticleSubmission,
  type SubmissionStatus,
} from "../../lib/firebase/article-submissions";
import { formatAdminDate } from "../../lib/admin-data";

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending_review: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  payment_pending: "Payment pending",
  paid: "Paid",
  published: "Published",
};

const STATUS_OPTIONS: SubmissionStatus[] = [
  "pending_review",
  "approved",
  "rejected",
  "payment_pending",
  "paid",
  "published",
];

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<ArticleSubmission[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<SubmissionStatus>("pending_review");
  const [adminNotes, setAdminNotes] = useState("");
  const [filter, setFilter] = useState<"all" | SubmissionStatus>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToArticleSubmissions(
      (items) => {
        setSubmissions(items);
        setLoading(false);
      },
      (err) => {
        console.error("Article submissions failed to load:", err);
        setError("Unable to load article applications.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const selected = submissions.find((item) => item.id === selectedId) ?? null;

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();

    return submissions.filter((item) => {
      const matchesStatus = filter === "all" || item.status === filter;
      const matchesSearch =
        !term ||
        [item.name, item.email, item.title, item.category]
          .join(" ")
          .toLowerCase()
          .includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [submissions, filter, search]);

  function openReview(item: ArticleSubmission) {
    setSelectedId(item.id);
    setStatus(item.status);
    setAdminNotes(item.adminNotes);
    setError("");
    setSuccess("");
  }

  async function saveReview() {
    if (!selected) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateArticleSubmission(selected.id, status, adminNotes);
      setSuccess("Submission review updated.");
    } catch (err) {
      console.error("Submission update failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to update submission.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeSubmission(item: ArticleSubmission) {
    if (!window.confirm("Permanently delete the application for " + item.title + "?")) {
      return;
    }

    setError("");

    try {
      await deleteArticleSubmission(item.id, item.title);
      if (selectedId === item.id) setSelectedId(null);
    } catch (err) {
      console.error("Submission deletion failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete application.",
      );
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">PAID PUBLISHING</p>
          <h1>Article Submissions</h1>
          <p>Review external article applications and manage their publishing status.</p>
        </div>
      </header>

      <p className="tp-admin-note">
        Payment is confirmed manually outside this CMS. Mark an application as
        Paid only after verifying payment. Publishing still requires an editor
        to create and publish the article separately.
      </p>

      {error && <p className="tp-admin-error" role="alert">{error}</p>}

      <div className="tp-submissions-layout">
        <section className="tp-admin-card">
          <div className="tp-submissions-toolbar">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search applicants or articles..."
              aria-label="Search article submissions"
            />
            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as "all" | SubmissionStatus)
              }
              aria-label="Filter submission status"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((item) => (
                <option value={item} key={item}>
                  {STATUS_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p>Loading applications...</p>
          ) : visible.length === 0 ? (
            <p>No applications found.</p>
          ) : (
            <div className="tp-submission-list">
              {visible.map((item) => (
                <article
                  className={
                    "tp-submission-list-item" +
                    (selectedId === item.id ? " selected" : "")
                  }
                  key={item.id}
                >
                  <button
                    type="button"
                    className="tp-submission-select"
                    onClick={() => openReview(item)}
                  >
                    <strong>{item.title}</strong>
                    <span>{item.name} · {item.category}</span>
                    <small>
                      {formatAdminDate(item.submittedAt?.toISOString() ?? "")}
                    </small>
                    <em className={"tp-submission-status " + item.status}>
                      {STATUS_LABELS[item.status]}
                    </em>
                  </button>
                  <button
                    type="button"
                    className="tp-admin-delete"
                    onClick={() => removeSubmission(item)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}

          <p className="tp-admin-footnote">Showing up to the latest 100 applications.</p>
        </section>

        <section className="tp-admin-card tp-submission-review">
          {!selected ? (
            <div className="tp-submission-empty">
              <span aria-hidden="true">↖</span>
              <h2>Select an application</h2>
              <p>Choose an application from the list to read and review it.</p>
            </div>
          ) : (
            <>
              <div className="tp-admin-card-head">
                <div>
                  <p className="tp-admin-eyebrow">APPLICATION REVIEW</p>
                  <h2>{selected.title}</h2>
                </div>
              </div>

              <div className="tp-submission-meta">
                <p><strong>Applicant:</strong> {selected.name}</p>
                <p><strong>Email:</strong> <a href={"mailto:" + selected.email}>{selected.email}</a></p>
                <p><strong>Topic:</strong> {selected.category}</p>
                <p><strong>Submitted:</strong> {selected.submittedAt?.toLocaleString() ?? "—"}</p>
              </div>

              <div className="tp-submission-content">
                <h3>Submitted article</h3>
                <pre>{selected.content}</pre>
              </div>

              <div className="tp-submission-controls">
                <label>
                  Publishing status
                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as SubmissionStatus)
                    }
                  >
                    {STATUS_OPTIONS.map((item) => (
                      <option value={item} key={item}>
                        {STATUS_LABELS[item]}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Internal notes
                  <textarea
                    value={adminNotes}
                    onChange={(event) => setAdminNotes(event.target.value)}
                    maxLength={2000}
                    rows={4}
                    placeholder="Editorial feedback, agreed pricing, payment reference..."
                  />
                </label>

                {success && <p className="tp-admin-success" role="status">{success}</p>}

                <button
                  type="button"
                  className="tp-btn"
                  onClick={saveReview}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Review"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
