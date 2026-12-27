"use client";

import { useEffect, useState } from "react";
import { saveContactSettings, subscribeToContactSettings, type SiteContactSettings } from "../../lib/firebase/siteSettings";

const empty: SiteContactSettings = { email: "techblogsdaily@gmail.com", phone: "", instagram: "https://www.instagram.com/techblogsdaily?utm_source=ig_web_button_share_sheet&knvt=ZDNlZDc0MzIxNw==", facebook: "" };

export default function AdminSection() {
  const [settings, setSettings] = useState<SiteContactSettings>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => subscribeToContactSettings((value) => {
    setSettings(value);
    setLoading(false);
  }, (error) => {
    console.error("Could not load contact settings:", error);
    setMessage("Unable to load settings.");
    setLoading(false);
  }), []);

  function update(key: keyof SiteContactSettings, value: string) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await saveContactSettings(settings);
      setMessage("Contact details saved successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  const fields: { key: "email" | "phone" | "instagram" | "facebook"; label: string; placeholder: string; type?: string }[] = [
    { key: "email", label: "Contact email", placeholder: "hello@example.com", type: "email" },
    { key: "phone", label: "Phone number", placeholder: "+92 300 0000000" },
    { key: "instagram", label: "Instagram profile URL", placeholder: "https://instagram.com/yourpage", type: "url" },
    { key: "facebook", label: "Facebook page URL", placeholder: "https://facebook.com/yourpage", type: "url" },
  ];

  return (
    <>
      <header className="tp-admin-heading">
        <div><p className="tp-admin-eyebrow">ADMIN STUDIO</p><h1>Settings</h1><p>Manage the public contact details shown on the website.</p></div>
      </header>
      <section className="tp-admin-card tp-admin-recent" style={{ maxWidth: 760, padding: 24 }}>
        <h2>Contact information</h2>
        <p>These details appear in the left panel of the Contact page. Changes are reflected on the public website automatically.</p>
        {loading ? <p>Loading settings...</p> : (
          <form onSubmit={handleSave} style={{ display: "grid", gap: 18, marginTop: 22 }}>
            {fields.map((field) => (
              <label key={field.key} style={{ display: "grid", gap: 8, fontSize: 13, fontWeight: 700 }}>
                {field.label}
                <input type={field.type ?? "text"} value={settings[field.key]} onChange={(event) => update(field.key, event.target.value)} placeholder={field.placeholder} style={{ width: "100%", padding: "12px 14px", border: "1px solid #dedede", borderRadius: 8, color: "#171717", background: "#fff" }} />
              </label>
            ))}
            <button className="tp-btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Save contact details"}</button>
          </form>
        )}
        {message && <p role="status" style={{ marginTop: 16 }}>{message}</p>}
      </section>
    </>
  );
}
