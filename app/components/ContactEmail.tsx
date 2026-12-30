"use client";

import { useSiteSettings } from "./SiteSettingsProvider";

export default function ContactEmail() {
  const { contactEmail } = useSiteSettings();

  return (
    <a className="inline-link" href={"mailto:" + contactEmail}>
      {contactEmail}
    </a>
  );
}
