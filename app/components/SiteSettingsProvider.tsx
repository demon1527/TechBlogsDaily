"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_SITE_SETTINGS,
  subscribeToPublicSiteSettings,
  type PublicSiteSettings,
} from "../lib/firebase/site-settings";

const SiteSettingsContext = createContext<PublicSiteSettings>(
  DEFAULT_SITE_SETTINGS,
);

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export default function SiteSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    return subscribeToPublicSiteSettings(
      setSettings,
      (error) => console.error("Public site settings failed to load:", error),
    );
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
