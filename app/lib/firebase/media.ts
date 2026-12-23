import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import { db } from "./firestore";
import { logAdminActivity } from "./activity";

export type MediaItem = {
  id: string;
  title: string;
  url: string;
  altText: string;
  createdAt: Date | null;
};

export type MediaInput = {
  title: string;
  url: string;
  altText: string;
};

const mediaRef = collection(db, "media");

function validateMedia(input: MediaInput) {
  const title = input.title.trim();
  const url = input.url.trim();
  const altText = input.altText.trim();

  if (!title || title.length > 120) {
    throw new Error("Media title must be between 1 and 120 characters.");
  }

  if (!/^https:\/\//i.test(url) || url.length > 2000) {
    throw new Error("Media URLs must be HTTPS links.");
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
      throw new Error("Media URLs must use HTTPS.");
    }
  } catch {
    throw new Error("Enter a valid HTTPS image URL.");
  }

  if (altText.length > 200) {
    throw new Error("Alternative text cannot exceed 200 characters.");
  }

  return { title, url, altText };
}

function mapMedia(id: string, data: Record<string, any>): MediaItem {
  return {
    id,
    title: data.title ?? "",
    url: data.url ?? "",
    altText: data.altText ?? "",
    createdAt: data.createdAt?.toDate?.() ?? null,
  };
}

export function subscribeToMediaItems(
  onData: (items: MediaItem[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(mediaRef, orderBy("createdAt", "desc"), limit(100)),
    (snapshot) => {
      onData(snapshot.docs.map((item) => mapMedia(item.id, item.data())));
    },
    onError,
  );
}

export async function addMediaItem(input: MediaInput) {
  const media = validateMedia(input);
  const existing = await getDocs(query(mediaRef, where("url", "==", media.url)));

  if (!existing.empty) {
    throw new Error("This image URL is already saved in the media library.");
  }

  const created = await addDoc(mediaRef, {
    ...media,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAdminActivity("Added media asset: " + media.title);
  return created;
}

export async function deleteMediaItem(id: string, title?: string) {
  await deleteDoc(doc(db, "media", id));
  await logAdminActivity("Deleted media asset: " + (title || id));
}
