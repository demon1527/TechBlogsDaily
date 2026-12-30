"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CONTACT_EMAIL } from "../lib/site";
import type { PublicSiteSettings } from "../lib/firebase/site-settings";

const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contactEmail: CONTACT_EMAIL,
  footerTagline: "Exploring the ideas and innovations shaping our world.",
  newsletterEnabled: true,
  adsEnabled: true,
};

const SiteSettingsContext = createContext<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export default function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void import("../lib/firebase/site-settings")
      .then(({ subscribeToPublicSiteSettings }) => {
        if (!active) return;
        unsubscribe = subscribeToPublicSiteSettings(
          (nextSettings) => {
            if (active) setSettings(nextSettings);
          },
          (error) => console.error("Public site settings failed to load:", error),
        );
      })
      .catch((error) => {
        console.error("Failed to initialize public site settings:", error);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
