import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";

import { db } from "./firestore";
import { logAdminActivity } from "./activity";

export type NewsletterStatus = "active" | "unsubscribed";

export type NewsletterSubscriber = {
  id: string;
  email: string;
  status: NewsletterStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hashEmail(email: string): Promise<string> {
  const bytes = new TextEncoder().encode(email);
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

export async function subscribeToNewsletter(email: string) {
  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail)
  ) {
    throw new Error("Please enter a valid email address.");
  }

  const emailHash = await hashEmail(normalizedEmail);

  // A deterministic document ID prevents normal repeat submissions from
  // creating duplicate records. Public users cannot read or update records.
  await setDoc(doc(db, "newsletterSubscribers", emailHash), {
    email: normalizedEmail,
    emailHash,
    status: "active",
    consent: true,
    source: "website",
    createdAt: serverTimestamp(),
  });
}

function mapSubscriber(
  id: string,
  data: Record<string, any>,
): NewsletterSubscriber {
  return {
    id,
    email: data.email ?? "",
    status: data.status === "unsubscribed" ? "unsubscribed" : "active",
    createdAt:
      data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
    updatedAt:
      data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
  };
}

export function subscribeToNewsletterSubscribers(
  onData: (subscribers: NewsletterSubscriber[]) => void,
  onError: (error: Error) => void,
) {
  const subscribersQuery = query(
    collection(db, "newsletterSubscribers"),
    orderBy("createdAt", "desc"),
    limit(200),
  );

  return onSnapshot(
    subscribersQuery,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) =>
          mapSubscriber(item.id, item.data()),
        ),
      );
    },
    onError,
  );
}

export async function updateNewsletterStatus(
  id: string,
  status: NewsletterStatus,
) {
  await updateDoc(doc(db, "newsletterSubscribers", id), {
    status,
    updatedAt: serverTimestamp(),
  });

  await logAdminActivity(
    status === "active"
      ? "Reactivated a newsletter subscriber"
      : "Unsubscribed an email address",
  );
}

export async function deleteNewsletterSubscriber(id: string) {
  await deleteDoc(doc(db, "newsletterSubscribers", id));
  await logAdminActivity("Deleted a newsletter subscriber");
}
