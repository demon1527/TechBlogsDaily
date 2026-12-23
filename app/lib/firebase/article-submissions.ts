import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "./firestore";
import { logAdminActivity } from "./activity";

export type SubmissionStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "payment_pending"
  | "paid"
  | "published";

export type ArticleSubmission = {
  id: string;
  name: string;
  email: string;
  title: string;
  category: string;
  content: string;
  status: SubmissionStatus;
  adminNotes: string;
  submittedAt: Date | null;
  updatedAt: Date | null;
};

export type ArticleSubmissionInput = {
  name: string;
  email: string;
  title: string;
  category: string;
  content: string;
  originalityConfirmed: boolean;
  consent: boolean;
};

const submissionsRef = collection(db, "articleSubmissions");

function validateSubmission(input: ArticleSubmissionInput) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const title = input.title.trim();
  const category = input.category.trim();
  const content = input.content.trim();

  if (!name || name.length > 120) {
    throw new Error("Enter your name (up to 120 characters).");
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error("Enter a valid email address.");
  }

  if (!title || title.length > 150) {
    throw new Error("Article title must be between 1 and 150 characters.");
  }

  if (!category || category.length > 120) {
    throw new Error("Choose an article topic.");
  }

  if (content.length < 100 || content.length > 15000) {
    throw new Error("Article content must be between 100 and 15,000 characters.");
  }

  if (!input.originalityConfirmed || !input.consent) {
    throw new Error("Confirm the originality and submission terms to continue.");
  }

  return { name, email, title, category, content };
}

export async function createArticleSubmission(
  input: ArticleSubmissionInput,
) {
  const submission = validateSubmission(input);

  return addDoc(submissionsRef, {
    ...submission,
    status: "pending_review",
    originalityConfirmed: true,
    consent: true,
    source: "website",
    submittedAt: serverTimestamp(),
  });
}

function mapSubmission(
  id: string,
  data: Record<string, any>,
): ArticleSubmission {
  const validStatuses: SubmissionStatus[] = [
    "pending_review",
    "approved",
    "rejected",
    "payment_pending",
    "paid",
    "published",
  ];

  return {
    id,
    name: data.name ?? "",
    email: data.email ?? "",
    title: data.title ?? "",
    category: data.category ?? "",
    content: data.content ?? "",
    status: validStatuses.includes(data.status)
      ? data.status
      : "pending_review",
    adminNotes: data.adminNotes ?? "",
    submittedAt:
      data.submittedAt instanceof Timestamp
        ? data.submittedAt.toDate()
        : null,
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate()
        : null,
  };
}

export function subscribeToArticleSubmissions(
  onData: (submissions: ArticleSubmission[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(submissionsRef, orderBy("submittedAt", "desc"), limit(100)),
    (snapshot) => {
      onData(
        snapshot.docs.map((item) =>
          mapSubmission(item.id, item.data()),
        ),
      );
    },
    onError,
  );
}

export async function updateArticleSubmission(
  id: string,
  status: SubmissionStatus,
  adminNotes: string,
) {
  await updateDoc(doc(db, "articleSubmissions", id), {
    status,
    adminNotes: adminNotes.trim().slice(0, 2000),
    updatedAt: serverTimestamp(),
  });

  await logAdminActivity("Updated paid article submission: " + status);
}

export async function deleteArticleSubmission(id: string, title?: string) {
  await deleteDoc(doc(db, "articleSubmissions", id));
  await logAdminActivity("Deleted article submission: " + (title || id));
}
