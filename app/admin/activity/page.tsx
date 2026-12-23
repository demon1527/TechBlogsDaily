"use client";

import { useEffect, useState } from "react";
import {
  subscribeToAdminActivity,
  type AdminActivity,
} from "../../lib/firebase/activity";
import { formatAdminDate } from "../../lib/admin-data";

export default function AdminActivityPage() {
  const [items, setItems] = useState<AdminActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAdminActivity(
      (activity) => {
        setItems(activity);
        setLoading(false);
      },
      (err) => {
        console.error("Activity history failed to load:", err);
        setError("Unable to load activity history.");
        setLoading(false);
      },
      100,
    );

    return unsubscribe;
  }, []);

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">AUDIT TRAIL</p>
          <h1>Activity</h1>
          <p>Recent administrator actions recorded by the CMS.</p>
        </div>
      </header>

      <section className="tp-admin-card tp-admin-recent">
        <div className="tp-admin-card-head">
          <div>
            <p className="tp-admin-eyebrow">LATEST EVENTS</p>
            <h2>Activity History</h2>
          </div>
          <span className="tp-admin-footnote">Latest 100 records</span>
        </div>

        {error && <p className="tp-admin-error" role="alert">{error}</p>}

        {loading ? (
          <p>Loading activity...</p>
        ) : items.length === 0 ? (
          <p>No activity has been recorded yet.</p>
        ) : (
          <div className="tp-activity-list">
            {items.map((item) => (
              <div className="tp-activity-item" key={item.id}>
                <span className="tp-activity-dot" />
                <div>
                  <strong>{item.text}</strong>
                  <small>
                    {item.createdAt
                      ? item.createdAt.toLocaleString()
                      : formatAdminDate("")}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
