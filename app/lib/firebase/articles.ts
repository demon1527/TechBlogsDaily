import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  documentId,
  endBefore,
  getDocs,
  getCountFromServer,
  limit,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QuerySnapshot,
  where,
} from "firebase/firestore";

import { db } from "./firestore";
import { sanitizeArticleHtml } from "../security/sanitize";
import { logAdminActivity } from "./activity";

export type ArticleStatus = "draft" | "published" | "scheduled";

export type ArticleInput = {
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  imageUrl: string;
  status: ArticleStatus;
  author: string;
  scheduledAt: Date | null;
  publishedAt?: Date | null;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  imageUrl: string;
  featured: boolean;
  featuredAt: Date | null;
  status: ArticleStatus;
  author: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  publishedAt: Date | null;
  scheduledAt: Date | null;
};

export type ArticleCursor = {
  publishedAt: number;
  id: string;
};

export type PublishedArticlePage = {
  articles: Article[];
  hasNext: boolean;
  firstCursor: ArticleCursor | null;
  lastCursor: ArticleCursor | null;
};

export type AdminArticleCursor = {
  updatedAt: number;
  id: string;
};

export type AdminArticlePage = {
  articles: Article[];
  hasNext: boolean;
  firstCursor: AdminArticleCursor | null;
  lastCursor: AdminArticleCursor | null;
};

export type AdminArticleCounts = {
  total: number;
  published: number;
  draft: number;
  scheduled: number;
};

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }

  if (value instanceof Date) {
    return value;
  }

  return null;
}

function mapArticle(
  id: string,
  data: Record<string, any>,
): Article {
  const status: ArticleStatus =
    data.status === "published" || data.status === "scheduled"
      ? data.status
      : "draft";

  return {
    id,
    title: data.title ?? "",
    slug: data.slug ?? "",
    description: data.description ?? "",
    content: data.content ?? "",
    category: data.category ?? "",
    imageUrl: data.imageUrl ?? "",
    featured: data.featured === true,
    featuredAt: toDate(data.featuredAt),
    status,
    author: data.author ?? "",
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    publishedAt: toDate(data.publishedAt),
    scheduledAt: toDate(data.scheduledAt),
  };
}

function mapSnapshot(snapshot: QuerySnapshot<DocumentData, DocumentData>): Article[] {
  return snapshot.docs.map((document) =>
    mapArticle(document.id, document.data()),
  );
}

function toCursor(article: Article | undefined): ArticleCursor | null {
  if (!article?.publishedAt) return null;

  return {
    publishedAt: article.publishedAt.getTime(),
    id: article.id,
  };
}

export async function getArticles(): Promise<Article[]> {
  const snapshot = await getDocs(collection(db, "articles"));

  return mapSnapshot(snapshot).sort(
    (a, b) =>
      (b.updatedAt?.getTime() ?? 0) -
      (a.updatedAt?.getTime() ?? 0),
  );
}

/**
 * Legacy unbounded helper. Prefer the bounded public query helpers below.
 */
export async function getPublishedArticles(): Promise<Article[]> {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    orderBy("publishedAt", "desc"),
  );

  const snapshot = await getDocs(articlesQuery);
  return mapSnapshot(snapshot);
}

export async function getLatestPublishedArticles(
  pageSize = 6,
): Promise<Article[]> {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    orderBy("publishedAt", "desc"),
    limit(pageSize),
  );

  return mapSnapshot(await getDocs(articlesQuery));
}


export async function getPublishedArticleCountsByCategory(
  categories: string[],
): Promise<Record<string, number>> {
  const results = await Promise.all(
    categories.map(async (category) => {
      const count = await getCountFromServer(
        query(
          collection(db, "articles"),
          where("status", "==", "published"),
          where("category", "==", category),
        ),
      );

      return [category.trim().toLowerCase(), count.data().count] as const;
    }),
  );

  return Object.fromEntries(results);
}

export async function getPublishedArticlesByCategory(
  category: string,
): Promise<Article[]> {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    where("category", "==", category),
    orderBy("publishedAt", "desc"),
  );

  return mapSnapshot(await getDocs(articlesQuery));
}


export async function getPublishedArticlesByCategoryPage({
  category,
  pageSize = 9,
  after,
  before,
}: {
  category: string;
  pageSize?: number;
  after?: ArticleCursor;
  before?: ArticleCursor;
}): Promise<PublishedArticlePage> {
  const baseQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    where("category", "==", category),
    orderBy("publishedAt", "desc"),
    orderBy(documentId(), "desc"),
  );

  let snapshot;

  if (before) {
    snapshot = await getDocs(
      query(
        baseQuery,
        endBefore(Timestamp.fromMillis(before.publishedAt), before.id),
        limitToLast(pageSize),
      ),
    );
  } else if (after) {
    snapshot = await getDocs(
      query(
        baseQuery,
        startAfter(Timestamp.fromMillis(after.publishedAt), after.id),
        limit(pageSize + 1),
      ),
    );
  } else {
    snapshot = await getDocs(query(baseQuery, limit(pageSize + 1)));
  }

  let documents = snapshot.docs;
  const hasNext = before ? true : documents.length > pageSize;

  if (documents.length > pageSize) {
    documents = before
      ? documents.slice(-pageSize)
      : documents.slice(0, pageSize);
  }

  const articles = documents.map((document) =>
    mapArticle(document.id, document.data()),
  );

  return {
    articles,
    hasNext,
    firstCursor: toCursor(articles[0]),
    lastCursor: toCursor(articles[articles.length - 1]),
  };
}

export async function getPublishedArticleBySlug(
  slug: string,
): Promise<Article | null> {
  const articleQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    where("slug", "==", slug),
    limit(1),
  );

  const snapshot = await getDocs(articleQuery);
  const first = snapshot.docs[0];

  return first ? mapArticle(first.id, first.data()) : null;
}

export async function getRelatedPublishedArticles(
  category: string,
  excludeId: string,
  pageSize = 3,
): Promise<Article[]> {
  const relatedQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    where("category", "==", category),
    orderBy("publishedAt", "desc"),
    limit(pageSize + 1),
  );

  return mapSnapshot(await getDocs(relatedQuery))
    .filter((article) => article.id !== excludeId)
    .slice(0, pageSize);
}

/**
 * Cursor pagination avoids downloading the full published collection just to
 * display one page. The document ID is a deterministic tie-breaker for
 * articles that share the same publishedAt timestamp.
 */
export async function getPublishedArticlesPage({
  pageSize = 10,
  after,
  before,
}: {
  pageSize?: number;
  after?: ArticleCursor;
  before?: ArticleCursor;
} = {}): Promise<PublishedArticlePage> {
  const baseQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    orderBy("publishedAt", "desc"),
    orderBy(documentId(), "desc"),
  );

  let snapshot;

  if (before) {
    snapshot = await getDocs(
      query(
        baseQuery,
        endBefore(Timestamp.fromMillis(before.publishedAt), before.id),
        limitToLast(pageSize),
      ),
    );
  } else if (after) {
    snapshot = await getDocs(
      query(
        baseQuery,
        startAfter(Timestamp.fromMillis(after.publishedAt), after.id),
        limit(pageSize + 1),
      ),
    );
  } else {
    snapshot = await getDocs(query(baseQuery, limit(pageSize + 1)));
  }

  let documents = snapshot.docs;
  const hasNext = before ? true : documents.length > pageSize;

  if (documents.length > pageSize) {
    documents = before
      ? documents.slice(-pageSize)
      : documents.slice(0, pageSize);
  }

  const articles = documents.map((document) =>
    mapArticle(document.id, document.data()),
  );

  return {
    articles,
    hasNext,
    firstCursor: toCursor(articles[0]),
    lastCursor: toCursor(articles[articles.length - 1]),
  };
}


function toAdminCursor(article: Article | undefined): AdminArticleCursor | null {
  if (!article?.updatedAt) return null;

  return {
    updatedAt: article.updatedAt.getTime(),
    id: article.id,
  };
}

export async function getAdminArticleCounts(): Promise<AdminArticleCounts> {
  const articles = collection(db, "articles");
  const [total, published, draft, scheduled] = await Promise.all([
    getCountFromServer(articles),
    getCountFromServer(query(articles, where("status", "==", "published"))),
    getCountFromServer(query(articles, where("status", "==", "draft"))),
    getCountFromServer(query(articles, where("status", "==", "scheduled"))),
  ]);

  return {
    total: total.data().count,
    published: published.data().count,
    draft: draft.data().count,
    scheduled: scheduled.data().count,
  };
}

export async function getRecentAdminArticles(pageSize = 5): Promise<Article[]> {
  const recentQuery = query(
    collection(db, "articles"),
    orderBy("updatedAt", "desc"),
    limit(pageSize),
  );

  return mapSnapshot(await getDocs(recentQuery));
}

export async function getAdminArticlesPage({
  pageSize = 20,
  status,
  after,
  before,
}: {
  pageSize?: number;
  status?: ArticleStatus;
  after?: AdminArticleCursor;
  before?: AdminArticleCursor;
} = {}): Promise<AdminArticlePage> {
  const articles = collection(db, "articles");
  const baseQuery = status
    ? query(
        articles,
        where("status", "==", status),
        orderBy("updatedAt", "desc"),
        orderBy(documentId(), "desc"),
      )
    : query(
        articles,
        orderBy("updatedAt", "desc"),
        orderBy(documentId(), "desc"),
      );

  let snapshot;

  if (before) {
    snapshot = await getDocs(
      query(
        baseQuery,
        endBefore(Timestamp.fromMillis(before.updatedAt), before.id),
        limitToLast(pageSize),
      ),
    );
  } else if (after) {
    snapshot = await getDocs(
      query(
        baseQuery,
        startAfter(Timestamp.fromMillis(after.updatedAt), after.id),
        limit(pageSize + 1),
      ),
    );
  } else {
    snapshot = await getDocs(query(baseQuery, limit(pageSize + 1)));
  }

  let documents = snapshot.docs;
  const hasNext = before ? true : documents.length > pageSize;

  if (documents.length > pageSize) {
    documents = before
      ? documents.slice(-pageSize)
      : documents.slice(0, pageSize);
  }

  const pageArticles = documents.map((document) =>
    mapArticle(document.id, document.data()),
  );

  return {
    articles: pageArticles,
    hasNext,
    firstCursor: toAdminCursor(pageArticles[0]),
    lastCursor: toAdminCursor(pageArticles[pageArticles.length - 1]),
  };
}

export function subscribeToArticles(
  onData: (articles: Article[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    collection(db, "articles"),
    (snapshot) => {
      const articles = snapshot.docs
        .map((document) =>
          mapArticle(document.id, document.data()),
        )
        .sort(
          (a, b) =>
            (b.updatedAt?.getTime() ?? 0) -
            (a.updatedAt?.getTime() ?? 0),
        );

      onData(articles);
    },
    (error) => onError(error),
  );
}

export function subscribeToPublishedArticles(
  onData: (articles: Article[]) => void,
  onError: (error: Error) => void,
) {
  const articlesQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
  );

  return onSnapshot(
    articlesQuery,
    (snapshot) => {
      const articles = mapSnapshot(snapshot).sort(
        (a, b) =>
          (b.publishedAt?.getTime() ?? b.createdAt?.getTime() ?? 0) -
          (a.publishedAt?.getTime() ?? a.createdAt?.getTime() ?? 0),
      );

      onData(articles);
    },
    (error) => onError(error),
  );
}

export function subscribeToFeaturedArticles(
  onData: (articles: Article[]) => void,
  onError: (error: Error) => void,
) {
  const featuredQuery = query(
    collection(db, "articles"),
    where("status", "==", "published"),
    where("featured", "==", true),
    orderBy("publishedAt", "desc"),
    limit(12),
  );

  return onSnapshot(
    featuredQuery,
    (snapshot) => {
      const articles = mapSnapshot(snapshot).sort(
        (a, b) =>
          (b.featuredAt?.getTime() ?? b.publishedAt?.getTime() ?? 0) -
          (a.featuredAt?.getTime() ?? a.publishedAt?.getTime() ?? 0),
      );

      onData(articles);
    },
    onError,
  );
}

export async function deleteArticle(id: string, title?: string) {
  await deleteDoc(doc(db, "articles", id));
  await logAdminActivity("Deleted article: " + (title || id));
}

export async function createArticle(data: ArticleInput) {
  const articleData = {
    title: data.title,
    slug: data.slug,
    description: data.description,
    content: sanitizeArticleHtml(data.content),
    category: data.category,
    imageUrl: data.imageUrl,
    featured: false,
    featuredAt: null,
    status: data.status,
    author: data.author,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    publishedAt:
      data.status === "published" ? serverTimestamp() : null,
    scheduledAt: data.scheduledAt,
  };

  const created = await addDoc(collection(db, "articles"), articleData);
  await logAdminActivity("Created article: " + data.title.trim());
  return created;
}

export async function updateArticle(
  id: string,
  data: ArticleInput,
) {
  const articleData = {
    title: data.title,
    slug: data.slug,
    description: data.description,
    content: sanitizeArticleHtml(data.content),
    category: data.category,
    imageUrl: data.imageUrl,
    status: data.status,
    author: data.author,
    updatedAt: serverTimestamp(),
    publishedAt:
      data.status === "published"
        ? data.publishedAt ?? serverTimestamp()
        : null,
    scheduledAt: data.scheduledAt,
  };

  await updateDoc(doc(db, "articles", id), articleData);
  await logAdminActivity("Updated article: " + data.title.trim());
}

export async function setArticleFeatured(
  id: string,
  featured: boolean,
) {
  await updateDoc(doc(db, "articles", id), {
    featured,
    featuredAt: featured ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity(
    featured ? "Added an article to Featured" : "Removed an article from Featured",
  );
}
