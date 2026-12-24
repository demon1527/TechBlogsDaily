"use client";

import { useEffect, useState } from "react";
import { subscribeToContactSettings, defaultContactSettings, type SiteContactSettings } from "../../lib/firebase/siteSettings";

export default function ContactPage() {
  const [settings, setSettings] = useState<SiteContactSettings>(defaultContactSettings);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => subscribeToContactSettings(setSettings, (error) => console.error("Contact details unavailable:", error)), []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const title = String(formData.get("title") ?? "");
    const category = String(formData.get("category") ?? "");
    const message = String(formData.get("message") ?? "");
    const subject = encodeURIComponent(`Article Submission: ${title}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nArticle Title: ${title}\nCategory: ${category}\n\nArticle Details:\n${message}`);
    window.location.href = `mailto:${settings.email || defaultContactSettings.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  }

  return (
    <main className="contact-page themed-page">
      <header className="contact-heading">
        <span className="home-section-label">GET IN TOUCH</span>
        <h1>Contact TechBlogsDaily</h1>
        <p>Want to publish your article? Send us your details. Our editorial team will review your submission.</p>
      </header>
      <section className="contact-layout">
        <aside className="contact-details-card">
          <span className="contact-panel-eyebrow">LET'S CONNECT</span>
          <h2>Reach our team.</h2>
          <p className="contact-panel-intro">Have a question, idea or collaboration in mind? Get in touch with us.</p>
          {settings.email && <div className="contact-detail"><strong>EMAIL</strong><a href={`mailto:${settings.email}`}>{settings.email}</a></div>}
          {settings.phone && <div className="contact-detail"><strong>PHONE</strong><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a></div>}
          {settings.instagram && <div className="contact-detail"><strong>INSTAGRAM</strong><a href={settings.instagram} target="_blank" rel="noreferrer">Visit our Instagram ↗</a></div>}
          {settings.facebook && <div className="contact-detail"><strong>FACEBOOK</strong><a href={settings.facebook} target="_blank" rel="noreferrer">Visit our Facebook ↗</a></div>}
        </aside>
        <section className="contact-form-card">
          <h2>Submit Your Article</h2>
          {submitted ? <p>Your email application should now open with your submission. Please send the prepared email to complete your request.</p> : (
            <form onSubmit={handleSubmit}>
              <label>Your Name<input name="name" required maxLength={100} placeholder="Enter your name" /></label>
              <label>Email Address<input type="email" name="email" required placeholder="Enter your email" /></label>
              <label>Article Title<input name="title" required maxLength={180} placeholder="Your proposed article title" /></label>
              <label>Topic<input name="category" required placeholder="e.g. Technology, Science, Gadgets" /></label>
              <label>Article Details<textarea name="message" required rows={6} placeholder="Tell us about your article..." /></label>
              <button type="submit">Continue Submission &#8594;</button>
            </form>
          )}
        </section>
      </section>
    </main>
  );
}
