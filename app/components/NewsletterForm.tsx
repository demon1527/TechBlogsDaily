"use client";

import { useState } from "react";
import { useSiteSettings } from "./SiteSettingsProvider";

type FormStatus = "idle" | "loading" | "error" | "duplicate" | "done";

export default function NewsletterForm() {
  const { newsletterEnabled } = useSiteSettings();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail)) {
      setStatus("error");
      setErrorMessage("Enter a valid email address, like you@example.com.");
      return;
    }
    if (!consent) {
      setStatus("error");
      setErrorMessage("Please agree to receive newsletter updates.");
      return;
    }

    setStatus("loading");
    try {
      const { subscribeToNewsletter } = await import("../lib/firebase/newsletter");
      await subscribeToNewsletter(normalizedEmail);
      setStatus("done");
      setEmail("");
      setConsent(false);
    } catch (error) {
      console.error("Newsletter signup failed:", error);
      const code = (error as { code?: string })?.code;
      if (code === "permission-denied") {
        setStatus("duplicate");
        setErrorMessage("This address may already be subscribed. If you think this is a mistake, contact us.");
      } else {
        setStatus("error");
        setErrorMessage("We couldn't save your subscription right now. Please try again later.");
      }
    }
  }

  if (!newsletterEnabled) {
    return <p className="form-message" role="status">Newsletter signups are temporarily paused.</p>;
  }
  if (status === "done") {
    return <p className="form-message" role="status">Thanks! Your email has been added to the TechBlogsDaily newsletter list.</p>;
  }

  return (
    <form className="newsletter-form" onSubmit={onSubmit} noValidate aria-busy={status === "loading"}>
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <input
        id="newsletter-email"
        type="email"
        autoComplete="email"
        maxLength={254}
        placeholder="you@example.com"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          if (status === "error" || status === "duplicate") {
            setStatus("idle");
            setErrorMessage("");
          }
        }}
        aria-invalid={status === "error" || status === "duplicate"}
        aria-describedby={errorMessage ? "newsletter-error" : "newsletter-consent"}
        disabled={status === "loading"}
      />
      <label id="newsletter-consent" className="newsletter-consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          disabled={status === "loading"}
        />
        <span>I agree to receive occasional TechBlogsDaily updates. I can unsubscribe anytime.</span>
      </label>
      <button type="submit" className="newsletter-button" disabled={status === "loading"}>
        {status === "loading" ? "SAVING..." : "SUBSCRIBE"} <span aria-hidden="true">↗</span>
      </button>
      {errorMessage && <p id="newsletter-error" className="form-error" role="alert">{errorMessage}</p>}
    </form>
  );
}