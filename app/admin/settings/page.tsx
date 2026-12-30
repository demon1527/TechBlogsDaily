"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  savePublicSiteSettings,
  subscribeToPublicSiteSettings,
  type PublicSiteSettings,
} from "../../lib/firebase/site-settings";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PublicSiteSettings>(
    DEFAULT_SITE_SETTINGS,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToPublicSiteSettings(
      (value) => {
        setSettings(value);
        setLoading(false);
      },
      (err) => {
        console.error("Site settings failed to load:", err);
        setError("Unable to load site settings.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  function updateField<K extends keyof PublicSiteSettings>(
    field: K,
    value: PublicSiteSettings[K],
  ) {
    setSettings((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await savePublicSiteSettings(settings);
      setSuccess("Website settings saved. Public pages will update automatically.");
    } catch (err) {
      console.error("Site settings save failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to save website settings.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">CONFIGURATION</p>
          <h1>Settings</h1>
          <p>Manage public contact details, newsletter visibility and advertising.</p>
        </div>
      </header>

      <section className="tp-admin-card tp-settings-card">
        <div className="tp-admin-card-head">
          <div>
            <p className="tp-admin-eyebrow">PUBLIC WEBSITE</p>
            <h2>General Settings</h2>
          </div>
        </div>

        {loading ? (
          <p>Loading website settings...</p>
        ) : (
          <form className="tp-author-form" onSubmit={handleSubmit}>
            <label>
              Public contact email
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(event) =>
                  updateField("contactEmail", event.target.value)
                }
                maxLength={254}
                required
              />
              <small>Used on the Contact page, Privacy Policy and public footer.</small>
            </label>

            <label>
              Footer tagline
              <textarea
                value={settings.footerTagline}
                onChange={(event) =>
                  updateField("footerTagline", event.target.value)
                }
                maxLength={160}
                rows={3}
                required
              />
              <small>Displayed below the TechBlogsDaily logo.</small>
            </label>

            <div className="tp-settings-toggle">
              <div>
                <strong>Newsletter signups</strong>
                <p>
                  Allow visitors to submit their email address to the subscriber
                  list. Existing records are retained when disabled.
                </p>
              </div>
              <label className="tp-toggle-row">
                <input
                  type="checkbox"
                  checked={settings.newsletterEnabled}
                  onChange={(event) =>
                    updateField("newsletterEnabled", event.target.checked)
                  }
                />
                Enabled
              </label>
            </div>

            <div className="tp-settings-toggle">
              <div>
                <strong>Advertisements</strong>
                <p>
                  Show configured AdSense placements across the public website.
                  This does not override individual placement settings.
                </p>
              </div>
              <label className="tp-toggle-row">
                <input
                  type="checkbox"
                  checked={settings.adsEnabled}
                  onChange={(event) =>
                    updateField("adsEnabled", event.target.checked)
                  }
                />
                Enabled
              </label>
            </div>

            {error && <p className="tp-admin-error" role="alert">{error}</p>}
            {success && <p className="tp-admin-success" role="status">{success}</p>}

            <button type="submit" className="tp-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </form>
        )}
      </section>

      <p className="tp-admin-footnote">
        Changes are stored in Firestore and are reflected on public pages through
        a live settings subscription.
      </p>
    </>
  );
}
