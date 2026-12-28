import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firestore";

export type SiteContactSettings = {
  email: string;
  phone: string;
  instagram: string;
  facebook: string;
  updatedAt?: Date | null;
};

export const defaultContactSettings: SiteContactSettings = {
  email: "tblogsdaily@gmail.com",
  phone: "",
  instagram: "https://www.instagram.com/techblogsdaily/",
  facebook: "",
};

const settingsRef = doc(db, "siteSettings", "public");

export function subscribeToContactSettings(
  onData: (settings: SiteContactSettings) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(settingsRef, (snapshot) => {
    const data = snapshot.exists() ? snapshot.data() : {};
    onData({
      email: data.email === "techpulse108@gmail.com" || typeof data.email !== "string" ? defaultContactSettings.email : data.email,
      phone: typeof data.phone === "string" ? data.phone : "",
      instagram: typeof data.instagram === "string" ? data.instagram : "",
      facebook: typeof data.facebook === "string" ? data.facebook : "",
      updatedAt: data.updatedAt?.toDate?.() ?? null,
    });
  }, onError);
}

export async function saveContactSettings(settings: SiteContactSettings) {
  await setDoc(settingsRef, {
    email: settings.email.trim(),
    phone: settings.phone.trim(),
    instagram: settings.instagram.trim(),
    facebook: settings.facebook.trim(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}
