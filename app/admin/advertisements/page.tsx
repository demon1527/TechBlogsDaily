"use client";

import { useEffect, useState } from "react";
import {
  deleteAdPlacement,
  saveAdPlacement,
  subscribeToAdPlacements,
  type AdFormat,
  type AdPlacement,
} from "../../lib/firebase/ads";

const SUGGESTED_PLACEMENTS = [
  { id: "home-mid", label: "Homepage mid-page banner" },
  { id: "blog-top", label: "Blog listing heading banner" },
  { id: "categories-hero", label: "Categories heading banner" },
  { id: "category-hero", label: "Topic page heading banner" },
  { id: "featured-top", label: "Featured page heading banner" },
  { id: "featured-sidebar", label: "Featured stories sidebar" },
  { id: "about-hero", label: "About page heading banner" },
  { id: "contact-hero", label: "Contact page heading banner" },
  { id: "features-hero", label: "Features page heading banner" },
  { id: "privacy-hero", label: "Privacy page heading banner" },
  { id: "terms-hero", label: "Terms page heading banner" },
  { id: "submit-hero", label: "Blog submission page heading banner" },
  { id: "post-top", label: "Article heading sidebar" },
  { id: "post-bottom", label: "Article bottom banner" },
];

const EMPTY_FORM = {
  id: "",
  label: "",
  enabled: false,
  clientId: "",
  slotId: "",
  format: "auto" as AdFormat,
};

export default function AdminAdvertisementsPage() {
  const [placements, setPlacements] = useState<AdPlacement[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAdPlacements(
      (items) => {
        setPlacements(items);
        setLoading(false);
      },
      (err) => {
        console.error("Ad placements failed to load:", err);
        setError("Unable to load advertisement placements.");
        setLoading(false);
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
    setSuccess("");
  }

  function editPlacement(item: AdPlacement) {
    setEditing(true);
    setForm({
      id: item.id,
      label: item.label,
      enabled: item.enabled,
      clientId: item.clientId,
      slotId: item.slotId,
      format: item.format,
    });
    setError("");
    setSuccess("");
  }

  function chooseSuggested(id: string, label: string) {
    setEditing(false);
    setForm({ ...EMPTY_FORM, id, label });
    setError("");
    setSuccess("");
  }

  function resetForm() {
    setEditing(false);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await saveAdPlacement(form.id, {
        label: form.label,
        enabled: form.enabled,
        clientId: form.clientId,
        slotId: form.slotId,
        format: form.format,
      });
      resetForm();
      setSuccess("Advertisement placement saved.");
    } catch (err) {
      console.error("Ad placement save failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to save placement.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removePlacement(item: AdPlacement) {
    if (!window.confirm("Delete the " + item.label + " placement?")) return;

    setError("");

    try {
      await deleteAdPlacement(item.id);
      if (form.id === item.id) resetForm();
    } catch (err) {
      console.error("Ad placement deletion failed:", err);
      setError(
        err instanceof Error ? err.message : "Unable to delete placement.",
      );
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">MONETIZATION</p>
          <h1>Advertisements</h1>
          <p>Configure the AdSense placements used across the public website.</p>
        </div>
      </header>

      <div className="tp-ads-layout">
        <section className="tp-admin-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">
                {editing ? "EDIT PLACEMENT" : "NEW PLACEMENT"}
              </p>
              <h2>{editing ? "Update Ad Slot" : "Configure Ad Slot"}</h2>
            </div>
            {(editing || form.id) && (
              <button type="button" className="tp-admin-view" onClick={resetForm}>
                Clear
              </button>
            )}
          </div>

          <form className="tp-author-form" onSubmit={handleSubmit}>
            <label>
              Placement ID
              <input
                value={form.id}
                onChange={(event) => updateField("id", event.target.value)}
                placeholder="e.g. blog-top"
                disabled={editing}
                required
              />
            </label>

            <label>
              Placement label
              <input
                value={form.label}
                onChange={(event) => updateField("label", event.target.value)}
                maxLength={100}
                placeholder="Blog listing top banner"
                required
              />
            </label>

            <label>
              AdSense publisher ID
              <input
                value={form.clientId}
                onChange={(event) => updateField("clientId", event.target.value)}
                placeholder="ca-pub-1234567890123456"
              />
            </label>

            <label>
              AdSense ad slot ID
              <input
                value={form.slotId}
                onChange={(event) => updateField("slotId", event.target.value)}
                placeholder="1234567890"
              />
            </label>

            <label>
              Ad format
              <select
                value={form.format}
                onChange={(event) =>
                  updateField("format", event.target.value as AdFormat)
                }
              >
                <option value="auto">Auto responsive</option>
                <option value="horizontal">Horizontal</option>
                <option value="rectangle">Rectangle</option>
                <option value="vertical">Vertical</option>
              </select>
            </label>

            <label className="tp-toggle-row">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(event) => updateField("enabled", event.target.checked)}
              />
              Enable this advertisement placement
            </label>

            {form.enabled && (
              <p className="tp-admin-note">
                Enabling requires a valid AdSense publisher ID and ad slot ID.
                Ads will only appear after the publisher account and units are
                approved and active.
              </p>
            )}

            {error && <p className="tp-admin-error" role="alert">{error}</p>}
            {success && <p className="tp-admin-success" role="status">{success}</p>}

            <button type="submit" className="tp-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Placement"}
            </button>
          </form>

          <div className="tp-ads-suggestions">
            <strong>Suggested website placements</strong>
            {SUGGESTED_PLACEMENTS.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => chooseSuggested(item.id, item.label)}
              >
                {item.label} <small>{item.id}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="tp-admin-card">
          <div className="tp-admin-card-head">
            <div>
              <p className="tp-admin-eyebrow">LIVE CONFIGURATION</p>
              <h2>Ad Placements ({placements.length})</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading placements...</p>
          ) : placements.length === 0 ? (
            <p>No advertisement placements configured yet.</p>
          ) : (
            <div className="tp-ad-placement-list">
              {placements.map((item) => (
                <article className="tp-ad-placement-item" key={item.id}>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.id}</small>
                    <span className={item.enabled ? "enabled" : "disabled"}>
                      {item.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  <div className="tp-article-actions">
                    <button
                      type="button"
                      className="tp-admin-view"
                      onClick={() => editPlacement(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="tp-admin-delete"
                      onClick={() => removePlacement(item)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
