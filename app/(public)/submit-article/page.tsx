"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHero from "../../components/PageHero";
import {
  subscribeToCategories,
  type Category,
} from "../../lib/firebase/categories";
import { createArticleSubmission } from "../../lib/firebase/article-submissions";

const EMPTY_FORM = {
  name: "",
  email: "",
  title: "",
  category: "",
  content: "",
  originalityConfirmed: false,
  consent: false,
};

export default function SubmitArticlePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToCategories(
      (items) => {
        setCategories(items);
        setLoadingCategories(false);
        setForm((current) => ({
          ...current,
          category: current.category || items[0]?.name || "",
        }));
      },
      (err) => {
        console.error("Submission topics failed to load:", err);
        setLoadingCategories(false);
        setError("Unable to load article topics. Please try again later.");
      },
    );

    return unsubscribe;
  }, []);

  function updateField<K extends keyof typeof EMPTY_FORM>(
    field: K,
    value: (typeof EMPTY_FORM)[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.originalityConfirmed || !form.consent) {
      setError("Please confirm the originality and submission terms.");
      return;
    }

    setSubmitting(true);

    try {
      await createArticleSubmission(form);
      setSuccess(true);
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error("Article submission failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <PageHero
        eyebrow="WRITE FOR US"
        title="Submit Your Blog"
        description="Share your article with the TechBlogsDaily editorial team."
        adName="submit-hero"
      />

      <section className="submission-section">
        <div className="submission-intro">
          <span className="section-label">PAID PUBLISHING APPLICATION</span>
          <h2>Have a story worth sharing?</h2>
          <p>
            Send us your original article for editorial review. If it is a good
            fit, our team will contact you with the publishing offer and pricing
            before anything is published.
          </p>
          <p className="submission-important">
            Submitting this form does not guarantee publication. No payment is
            collected at this stage. Payment confirmation and editorial approval
            are handled separately.
          </p>
          <Link href="/contact" className="secondary-button">
            General questions? Contact us
          </Link>
        </div>

        <div className="submission-form-card">
          {success ? (
            <div className="submission-success" role="status">
              <span aria-hidden="true">✓</span>
              <h2>Application received.</h2>
              <p>
                Thank you for sharing your work. The editorial team will review
                your application and contact you at the email address provided.
              </p>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setForm({ ...EMPTY_FORM, category: categories[0]?.name ?? "" });
                  setSuccess(false);
                }}
              >
                Submit another article
              </button>
            </div>
          ) : (
            <form className="submission-form" onSubmit={handleSubmit}>
              <div className="submission-form-heading">
                <span className="section-label">YOUR APPLICATION</span>
                <h2>Article details</h2>
              </div>

              <div className="submission-two-col">
                <label>
                  Your name
                  <input
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Full name"
                    required
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                  />
                </label>
              </div>

              <label>
                Article title
                <input
                  value={form.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  maxLength={150}
                  placeholder="Give your article a clear title"
                  required
                />
              </label>

              <label>
                Topic
                <select
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  required
                  disabled={loadingCategories || categories.length === 0}
                >
                  {loadingCategories ? (
                    <option value="">Loading topics...</option>
                  ) : categories.length === 0 ? (
                    <option value="">No topics available</option>
                  ) : (
                    categories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <label>
                Paste your complete article
                <textarea
                  value={form.content}
                  onChange={(event) => updateField("content", event.target.value)}
                  minLength={100}
                  maxLength={15000}
                  rows={13}
                  placeholder="Paste your original article here. Plain text is accepted; our team will handle formatting after review."
                  required
                />
                <small>{form.content.length.toLocaleString()} / 15,000 characters (minimum 100)</small>
              </label>

              <label className="submission-check">
                <input
                  type="checkbox"
                  checked={form.originalityConfirmed}
                  onChange={(event) =>
                    updateField("originalityConfirmed", event.target.checked)
                  }
                  required
                />
                <span>
                  I confirm that this article is my original work or that I have
                  permission to submit it, and that it does not knowingly
                  infringe another person's rights.
                </span>
              </label>

              <label className="submission-check">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(event) =>
                    updateField("consent", event.target.checked)
                  }
                  required
                />
                <span>
                  I agree that TechBlogsDaily may review this submission and
                  contact me about editorial feedback, publishing availability
                  and pricing.
                </span>
              </label>

              {error && <p className="submission-error" role="alert">{error}</p>}

              <button
                type="submit"
                className="primary-button submission-submit"
                disabled={
                  submitting ||
                  loadingCategories ||
                  categories.length === 0
                }
              >
                {submitting ? "Submitting..." : "Send Application"}
                <span aria-hidden="true">&#8599;</span>
              </button>

              <p className="submission-privacy">
                Your application is private and can only be reviewed by
                administrators. See our <Link href="/privacy-policy">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
