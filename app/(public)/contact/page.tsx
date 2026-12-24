"use client";

import { useState } from "react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const title = String(formData.get("title") ?? "");
    const category = String(formData.get("category") ?? "");
    const message = String(formData.get("message") ?? "");

    const subject = encodeURIComponent(
      `Article Submission: ${title}`,
    );

    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nArticle Title: ${title}\nCategory: ${category}\n\nArticle Details:\n${message}`,
    );

    window.location.href =
      `mailto:contact@techblogsdaily.com?subject=${subject}&body=${body}`;

    setSubmitted(true);
  }

  return (
    <main className="contact-page">
      <header className="contact-heading">
        <span className="home-section-label">
          GET IN TOUCH
        </span>

        <h1>Contact TechBlogsDaily</h1>

        <p>
          Want to publish your article? Send us your details.
          Our editorial team will review your submission.
        </p>
      </header>

      <section className="contact-form-card">
        <h2>Submit Your Article</h2>

        {submitted ? (
          <p>
            Your email application should now open with your submission.
            Please send the prepared email to complete your request.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>
              Your Name
              <input
                name="name"
                required
                maxLength={100}
                placeholder="Enter your name"
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                name="email"
                required
                placeholder="Enter your email"
              />
            </label>

            <label>
              Article Title
              <input
                name="title"
                required
                maxLength={180}
                placeholder="Your proposed article title"
              />
            </label>

            <label>
              Topic
              <input
                name="category"
                required
                placeholder="e.g. Technology, Science, Food"
              />
            </label>

            <label>
              Article Details
              <textarea
                name="message"
                required
                rows={8}
                placeholder="Tell us about your article..."
              />
            </label>

            <button type="submit">
              Continue Submission &#8594;
            </button>
          </form>
        )}
      </section>
    </main>
  );
}