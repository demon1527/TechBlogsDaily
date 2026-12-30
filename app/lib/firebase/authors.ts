import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./firestore";
import { toSlug } from "../slug";
import { logAdminActivity } from "./activity";

export type Author = {
  id: string;
  name: string;
  slug: string;
  bio: string;
  avatarUrl: string;
  websiteUrl: string;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type AuthorInput = {
  name: string;
  bio: string;
  avatarUrl: string;
  websiteUrl: string;
};

const authorsRef = collection(db, "authors");

function validateAuthor(input: AuthorInput) {
  const name = input.name.trim();
  const slug = toSlug(name);
  const bio = input.bio.trim();
  const avatarUrl = input.avatarUrl.trim();
  const websiteUrl = input.websiteUrl.trim();

  if (!name || name.length > 120 || !slug) {
    throw new Error("Author name must be between 1 and 120 characters.");
  }

  if (bio.length > 1000) {
    throw new Error("Author bio cannot exceed 1,000 characters.");
  }

  if (avatarUrl && !/^https:\/\//i.test(avatarUrl)) {
    throw new Error("Avatar image URLs must start with https://");
  }

  if (websiteUrl && !/^https:\/\//i.test(websiteUrl)) {
    throw new Error("Author website URLs must start with https://");
  }

  return { name, slug, bio, avatarUrl, websiteUrl };
}

async function ensureSlugAvailable(slug: string, currentId?: string) {
  const existing = await getDocs(query(authorsRef, where("slug", "==", slug)));

  if (existing.docs.some((item) => item.id !== currentId)) {
    throw new Error("An author with this name or profile URL already exists.");
  }
}

function mapAuthor(id: string, data: Record<string, any>): Author {
  return {
    id,
    name: data.name ?? "",
    slug: data.slug ?? "",
    bio: data.bio ?? "",
    avatarUrl: data.avatarUrl ?? "",
    websiteUrl: data.websiteUrl ?? "",
    createdAt: data.createdAt?.toDate?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

export function subscribeToAuthors(
  onData: (authors: Author[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    authorsRef,
    (snapshot) => {
      const authors = snapshot.docs
        .map((item) => mapAuthor(item.id, item.data()))
        .sort((a, b) => a.name.localeCompare(b.name));

      onData(authors);
    },
    onError,
  );
}

export async function addAuthor(input: AuthorInput) {
  const author = validateAuthor(input);
  await ensureSlugAvailable(author.slug);

  const created = await addDoc(authorsRef, {
    ...author,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logAdminActivity("Created author: " + author.name);
  return created;
}

export async function updateAuthor(id: string, input: AuthorInput) {
  const author = validateAuthor(input);
  await ensureSlugAvailable(author.slug, id);

  await updateDoc(doc(db, "authors", id), {
    ...author,
    updatedAt: serverTimestamp(),
  });

  await logAdminActivity("Updated author: " + author.name);
}

export async function deleteAuthor(id: string, name?: string) {
  await deleteDoc(doc(db, "authors", id));
  await logAdminActivity("Deleted author: " + (name || id));
}
