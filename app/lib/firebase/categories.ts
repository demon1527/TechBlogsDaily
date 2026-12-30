import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./firestore";
import { toSlug } from "../slug";
import { logAdminActivity } from "./activity";

export const categorySlugFromName = toSlug;

export type Category = {
  id: string;
  name: string;
  slug: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

const categoriesRef = collection(db, "categories");

async function ensureSlugAvailable(slug: string, currentId?: string) {
  const existing = await getDocs(
    query(categoriesRef, where("slug", "==", slug)),
  );

  if (existing.docs.some((item) => item.id !== currentId)) {
    throw new Error("A topic with this name or URL already exists.");
  }
}

function mapCategory(id: string, data: Record<string, any>): Category {
  return {
    id,
    name: data.name ?? "",
    slug: data.slug ?? "",
    createdAt: data.createdAt?.toDate?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

export async function getCategories(): Promise<Category[]> {
  const snapshot = await getDocs(categoriesRef);
  return snapshot.docs
    .map((item) => mapCategory(item.id, item.data()))
    .filter((category) => category.name && category.slug)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const snapshot = await getDocs(
    query(categoriesRef, where("slug", "==", slug), limit(1)),
  );
  const item = snapshot.docs[0];
  return item ? mapCategory(item.id, item.data()) : null;
}

export function subscribeToCategories(
  onData: (categories: Category[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    categoriesRef,
    (snapshot) => {
      const categories = snapshot.docs
        .map((item) => mapCategory(item.id, item.data()))
        .filter((category) => category.name && category.slug)
        .sort((a, b) => a.name.localeCompare(b.name));

      onData(categories);
    },
    onError,
  );
}

export async function addCategory(name: string) {
  const cleanName = name.trim();
  const slug = toSlug(cleanName);

  if (!cleanName || cleanName.length > 100 || !slug) {
    throw new Error("Enter a valid topic name (1–100 characters).");
  }

  await ensureSlugAvailable(slug);

  const created = await addDoc(categoriesRef, {
    name: cleanName,
    slug,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity("Created topic: " + cleanName);
  return created;
}

export async function updateCategory(id: string, name: string) {
  const cleanName = name.trim();
  const slug = toSlug(cleanName);

  if (!cleanName || cleanName.length > 100 || !slug) {
    throw new Error("Enter a valid topic name (1–100 characters).");
  }

  await ensureSlugAvailable(slug, id);

  await updateDoc(doc(db, "categories", id), {
    name: cleanName,
    slug,
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity("Updated topic: " + cleanName);
}

export async function deleteCategory(id: string) {
  await deleteDoc(doc(db, "categories", id));
  await logAdminActivity("Deleted a topic");
}

export async function migrateDefaultCategories() {
  const defaultCategories = [
    "Artificial Intelligence",
    "Technology",
    "Science",
    "Engineering",
    "Space",
    "Innovation",
    "Gadgets",
  ];

  const snapshot = await getDocs(categoriesRef);
  const existingSlugs = new Set(
    snapshot.docs.map((item) => item.data().slug),
  );

  let migrated = 0;

  for (const name of defaultCategories) {
    const slug = toSlug(name);
    if (existingSlugs.has(slug)) continue;

    await addDoc(categoriesRef, {
      name,
      slug,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    existingSlugs.add(slug);
    migrated++;
  }

  return migrated;
}
