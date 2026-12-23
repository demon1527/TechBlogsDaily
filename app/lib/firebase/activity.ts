import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { db } from "./firestore";

export type AdminActivity = {
  id: string;
  text: string;
  createdAt: Date | null;
};

export async function logAdminActivity(text: string) {
  try {
    await addDoc(collection(db, "adminActivity"), {
      text: text.trim().slice(0, 240),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Activity history must never make a successful content action fail.
    console.warn("Could not record admin activity:", error);
  }
}

export function subscribeToAdminActivity(
  onData: (items: AdminActivity[]) => void,
  onError: (error: Error) => void,
  pageSize = 10,
) {
  const activityQuery = query(
    collection(db, "adminActivity"),
    orderBy("createdAt", "desc"),
    limit(pageSize),
  );

  return onSnapshot(
    activityQuery,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) => {
          const data = item.data();
          const createdAt =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toDate()
              : null;

          return {
            id: item.id,
            text: data.text ?? "",
            createdAt,
          };
        }),
      );
    },
    onError,
  );
}
