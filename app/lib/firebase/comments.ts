import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db } from "./firestore";

export type ArticleComment = {
  id: string;
  name: string;
  text: string;
  createdAt: Date | null;
};

export function subscribeToArticleComments(
  articleId: string,
  onData: (comments: ArticleComment[]) => void,
  onError: (error: Error) => void,
) {
  const commentsRef = collection(db, "articles", articleId, "comments");
  return onSnapshot(query(commentsRef, orderBy("createdAt", "asc")), (snapshot) => {
    onData(snapshot.docs.map((item) => {
      const data = item.data();
      return { id: item.id, name: data.name ?? "Reader", text: data.text ?? "", createdAt: data.createdAt?.toDate?.() ?? null };
    }));
  }, onError);
}

export async function addArticleComment(articleId: string, name: string, text: string) {
  const cleanName = name.trim();
  const cleanText = text.trim();
  if (!cleanName || cleanName.length > 60) throw new Error("Please enter a name under 60 characters.");
  if (!cleanText || cleanText.length > 2000) throw new Error("Comment must be between 1 and 2,000 characters.");
  return addDoc(collection(db, "articles", articleId, "comments"), {
    name: cleanName,
    text: cleanText,
    createdAt: serverTimestamp(),
  });
}
