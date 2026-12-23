import { useSyncExternalStore } from "react";
import { posts } from "./posts";

// SAMPLE DATA for the admin screens. It is saved in this browser only
// (localStorage) so edits survive a refresh. It is replaced by Firestore
// when the backend is connected.

export type ArticleStatus = "published" | "draft" | "scheduled";
export type ArticleStyle = "ai" | "space" | "engineering";

export type AdminArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  status: ArticleStatus;
  /** Publish date, scheduled date, or (for drafts) the last edit date. ISO date. */
  date: string;
  /** Used to order "recent" lists. ISO date. */
  updatedAt: string;
  style: ArticleStyle;
};

export type ActivityItem = { id: string; text: string; date: string };

export type AdminData = { articles: AdminArticle[]; activity: ActivityItem[] };

const AUTHOR = "Editorial Team";

const published: AdminArticle[] = posts.map((p) => ({
  id: `art-${p.slug}`,
  title: p.title,
  slug: p.slug,
  excerpt: p.description,
  category: p.category,
  author: AUTHOR,
  status: "published",
  date: p.date,
  updatedAt: p.date,
  style: p.style,
}));

const extra: AdminArticle[] = [
  {
    id: "art-quantum-security",
    title: "How Quantum Computing Could Change Everyday Security",
    slug: "how-quantum-computing-could-change-everyday-security",
    excerpt: "What quantum machines mean for passwords, payments and privacy.",
    category: "Technology",
    author: AUTHOR,
    status: "draft",
    date: "2026-12-22",
    updatedAt: "2026-12-22",
    style: "ai",
  },
  {
    id: "art-wearables",
    title: "The Rise of Wearable Health Gadgets",
    slug: "the-rise-of-wearable-health-gadgets",
    excerpt: "From smart rings to patches, the gadgets tracking our health.",
    category: "Gadgets",
    author: AUTHOR,
    status: "draft",
    date: "2026-12-20",
    updatedAt: "2026-12-20",
    style: "engineering",
  },
  {
    id: "art-space-telescopes",
    title: "What the Next Generation of Space Telescopes Will See",
    slug: "what-the-next-generation-of-space-telescopes-will-see",
    excerpt: "A look at the observatories set to reshape astronomy.",
    category: "Space",
    author: AUTHOR,
    status: "scheduled",
    date: "2026-12-28",
    updatedAt: "2026-12-21",
    style: "space",
  },
  {
    id: "art-open-source-ai",
    title: "Why Open-Source AI Models Are Gaining Ground",
    slug: "why-open-source-ai-models-are-gaining-ground",
    excerpt: "Open models are closing the gap with closed ones. Here is why.",
    category: "Artificial Intelligence",
    author: AUTHOR,
    status: "scheduled",
    date: "2027-01-02",
    updatedAt: "2026-12-19",
    style: "ai",
  },
];

const seed: AdminData = {
  articles: [...published, ...extra],
  activity: [
    { id: "act-1", text: "Draft saved: How Quantum Computing Could Change Everyday Security", date: "2026-12-22" },
    { id: "act-2", text: "Scheduled for Dec 28: What the Next Generation of Space Telescopes Will See", date: "2026-12-21" },
    { id: "act-3", text: "Draft saved: The Rise of Wearable Health Gadgets", date: "2026-12-20" },
    { id: "act-4", text: "Scheduled for Jan 2: Why Open-Source AI Models Are Gaining Ground", date: "2026-12-19" },
    { id: "act-5", text: "Published: Artificial Intelligence: The Technology Redefining Our Future", date: "2026-12-18" },
  ],
};

const KEY = "tbd-admin-sample-v1";
const listeners = new Set<() => void>();
let cache: AdminData | null = null;

function load(): AdminData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as AdminData) : null;
    cache =
      parsed && Array.isArray(parsed.articles) && Array.isArray(parsed.activity)
        ? parsed
        : seed;
  } catch {
    cache = seed;
  }
  return cache;
}

function save(next: AdminData) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; the change still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAdminData() {
  const data = useSyncExternalStore(subscribe, load, () => seed);

  function deleteArticle(id: string) {
    const target = data.articles.find((a) => a.id === id);
    if (!target) return;
    save({
      articles: data.articles.filter((a) => a.id !== id),
      activity: [
        {
          id: `act-${Date.now()}`,
          text: `Deleted: ${target.title}`,
          date: new Date().toISOString().slice(0, 10),
        },
        ...data.activity,
      ].slice(0, 30),
    });
  }

  function resetSampleData() {
    save(seed);
  }

  return { ...data, deleteArticle, resetSampleData };
}

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  published: "Published",
  draft: "Draft",
  scheduled: "Scheduled",
};

export function formatAdminDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Small caption that goes with an article's date. */
export function dateCaption(status: ArticleStatus) {
  if (status === "published") return "Published";
  if (status === "scheduled") return "Goes live";
  return "Last edited";
}
