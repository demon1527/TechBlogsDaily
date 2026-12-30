import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "./firestore";
import { logAdminActivity } from "./activity";
import { CONTACT_EMAIL } from "../site";

export type PublicSiteSettings = {
  contactEmail: string;
  footerTagline: string;
  newsletterEnabled: boolean;
  adsEnabled: boolean;
};

export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  contactEmail: CONTACT_EMAIL,
  footerTagline: "Exploring the ideas and innovations shaping our world.",
  newsletterEnabled: true,
  adsEnabled: true,
};

const settingsRef = doc(db, "siteSettings", "public");

function validateSettings(input: PublicSiteSettings): PublicSiteSettings {
  const contactEmail = input.contactEmail.trim().toLowerCase();
  const footerTagline = input.footerTagline.trim();

  if (
    contactEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
  ) {
    throw new Error("Enter a valid contact email address.");
  }

  if (!footerTagline || footerTagline.length > 160) {
    throw new Error("Footer tagline must be between 1 and 160 characters.");
  }

  return {
    contactEmail,
    footerTagline,
    newsletterEnabled: input.newsletterEnabled === true,
    adsEnabled: input.adsEnabled === true,
  };
}

function mapSettings(data: Record<string, any> | undefined): PublicSiteSettings {
  return {
    contactEmail: data?.contactEmail ?? DEFAULT_SITE_SETTINGS.contactEmail,
    footerTagline: data?.footerTagline ?? DEFAULT_SITE_SETTINGS.footerTagline,
    newsletterEnabled:
      typeof data?.newsletterEnabled === "boolean"
        ? data.newsletterEnabled
        : DEFAULT_SITE_SETTINGS.newsletterEnabled,
    adsEnabled:
      typeof data?.adsEnabled === "boolean"
        ? data.adsEnabled
        : DEFAULT_SITE_SETTINGS.adsEnabled,
  };
}

export function subscribeToPublicSiteSettings(
  onData: (settings: PublicSiteSettings) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    settingsRef,
    (snapshot) => {
      onData(mapSettings(snapshot.exists() ? snapshot.data() : undefined));
    },
    onError,
  );
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const snapshot = await getDoc(settingsRef);
  return mapSettings(snapshot.exists() ? snapshot.data() : undefined);
}

export async function savePublicSiteSettings(input: PublicSiteSettings) {
  const settings = validateSettings(input);
  const existing = await getDoc(settingsRef);

  if (existing.exists()) {
    await updateDoc(settingsRef, {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(settingsRef, {
      ...settings,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await logAdminActivity("Updated public website settings");
}
