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
  email: "techblogsdaily@gmail.com",
  phone: "",
  instagram: "https://www.instagram.com/techblogsdaily?utm_source=ig_web_button_share_sheet&knvt=ZDNlZDc0MzIxNw==",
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
      email: typeof data.email === "string" ? data.email : defaultContactSettings.email,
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
