"use client";

import { useState } from "react";
import { addNewsletterSubscriber } from "../lib/firebase/subscribers";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setMessage("Please agree to receive newsletter updates.");
      return;
    }

    setSending(true);
    try {
      await addNewsletterSubscriber(normalizedEmail);
      setStatus("success");
      setMessage("Thanks! You're on the TechBlogsDaily newsletter list.");
      setEmail("");
      setConsent(false);
    } catch (error) {
      console.error("Newsletter subscription failed:", error);
      setStatus("error");
      setMessage(
        "We couldn't add that address. It may already be subscribed; please try again later.",
      );
    } finally {
      setSending(false);
    }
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
        onChange={(event) => {
          setEmail(event.target.value);
          if (status !== "idle") {
            setStatus("idle");
            setMessage("");
          }
        }}
        autoComplete="email"
        required
        aria-invalid={status === "error"}
        aria-describedby={message ? "newsletter-message" : undefined}
      />
      <label className="newsletter-consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <span>I agree to receive occasional TechBlogsDaily updates. I can unsubscribe anytime.</span>
      </label>
      <button type="submit" className="newsletter-button" disabled={sending}>
        {sending ? "SUBSCRIBING..." : "SUBSCRIBE"} <span aria-hidden="true">↗</span>
      </button>
      {message && (
        <p
          id="newsletter-message"
          className={status === "error" ? "form-error" : "form-message"}
          role={status === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      )}
    </form>
  );
}
