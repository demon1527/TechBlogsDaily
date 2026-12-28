import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "./firestore";

export type NewsletterSubscriber = {
  id: string;
  email: string;
  status: "active" | "unsubscribed";
  createdAt: Date | null;
};

const subscribersRef = collection(db, "subscribers");

export async function addNewsletterSubscriber(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }

  // The normalized email is the document ID, so the same address cannot
  // create multiple subscriber records.
  await setDoc(doc(db, "subscribers", normalizedEmail), {
    email: normalizedEmail,
    status: "active",
    consent: true,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToNewsletterSubscribers(
  onData: (subscribers: NewsletterSubscriber[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(subscribersRef, orderBy("createdAt", "desc")),
    (snapshot) => {
      onData(snapshot.docs.map((item) => {
        const data = item.data();
        return {
          id: item.id,
          email: data.email ?? item.id,
          status: data.status === "unsubscribed" ? "unsubscribed" : "active",
          createdAt: data.createdAt?.toDate?.() ?? null,
        };
      }));
    },
    onError,
  );
}

export async function deleteNewsletterSubscriber(subscriberId: string) {
  await deleteDoc(doc(db, "subscribers", subscriberId));
}
