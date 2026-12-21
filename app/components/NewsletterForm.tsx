"use client";

import { useState } from "react";

// UI only for now: the address is validated but not stored anywhere.
// Hook this up to Firestore (or an email service) in the backend stage.
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    setStatus(valid ? "done" : "error");
  }

  if (status === "done") {
    return <p className="form-message">Thanks! You're on the list.</p>;
  }

  return (
    <form className="newsletter-form" onSubmit={onSubmit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (status === "error") setStatus("idle");
        }}
        aria-invalid={status === "error"}
        aria-describedby={status === "error" ? "newsletter-error" : undefined}
      />
      <button type="submit" className="newsletter-button">
        SUBSCRIBE <span aria-hidden="true">↗</span>
      </button>
      {status === "error" && (
        <p id="newsletter-error" className="form-error" role="alert">
          Enter a valid email address, like you@example.com.
        </p>
      )}
    </form>
  );
}
