import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "./firestore";

export type Category = {
  id: string;
  name: string;
  slug: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

const categoriesRef = collection(db, "categories");

export function subscribeToCategories(
  onData: (categories: Category[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    categoriesRef,
    (snapshot) => {
      const categories = snapshot.docs
        .map((item) => {
          const data = item.data();

          return {
            id: item.id,
            name: data.name ?? "",
            slug: data.slug ?? "",
            createdAt: data.createdAt?.toDate?.() ?? null,
            updatedAt: data.updatedAt?.toDate?.() ?? null,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      onData(categories);
    },
    onError,
  );
}

function createSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function addCategory(name: string) {
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error("Category name cannot be empty.");
  }

  return addDoc(categoriesRef, {
    name: cleanName,
    slug: createSlug(cleanName),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateCategory(
  id: string,
  name: string,
) {
  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error("Category name cannot be empty.");
  }

  await updateDoc(doc(db, "categories", id), {
    name: cleanName,
    slug: createSlug(cleanName),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCategory(id: string) {
  const categorySnapshot = await getDocs(categoriesRef);

  const categoryDocument = categorySnapshot.docs.find(
    (item) => item.id === id,
  );

  if (!categoryDocument) {
    throw new Error("Category not found.");
  }

  const categoryName = categoryDocument.data().name;

  const articlesQuery = query(
    collection(db, "articles"),
    where("category", "==", categoryName),
  );

  const articlesSnapshot = await getDocs(articlesQuery);

  if (!articlesSnapshot.empty) {
    throw new Error(
      "This category still contains articles. Reassign or remove those articles before deleting it.",
    );
  }

  await deleteDoc(doc(db, "categories", id));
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

  for (const name of defaultCategories) {
    const slug = createSlug(name);

    if (existingSlugs.has(slug)) continue;

    await addDoc(categoriesRef, {
      name,
      slug,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    existingSlugs.add(slug);
  }
}