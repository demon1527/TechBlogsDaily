// TEMPORARY sample data. Once Firebase is connected, posts and categories
// will be read from Firestore instead of this file.

export type Post = {
  slug: string;
  category: string;
  title: string;
  description: string;
  readTime: string;
  date: string; // ISO date
  author?: string;
  style: "ai" | "space" | "engineering";
  featured?: boolean;
  imageUrl?: string;
  body: string[];
};

export const categories = [
  "Artificial Intelligence",
  "Technology",
  "Science",
  "Engineering",
  "Space",
  "Innovation",
  "Gadgets",
].map((name) => ({ name, slug: toSlug(name) }));

export function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const posts: Post[] = [
  {
    slug: "artificial-intelligence-redefining-our-future",
    category: "Artificial Intelligence",
    title: "Artificial Intelligence: The Technology Redefining Our Future",
    description:
      "Explore how intelligent systems are transforming industries, challenging conventional thinking and opening new possibilities.",
    readTime: "8 min read",
    date: "2026-12-18",
    style: "ai",
    featured: true,
    body: [
      "Artificial intelligence has moved from research labs into everyday tools. It now helps write, translate, diagnose and design, often without people noticing it is there.",
      "That reach brings real questions about jobs, privacy and trust. The companies and teams that answer them openly will shape how the technology is accepted.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
  {
    slug: "exploring-the-universe-beyond-our-planet",
    category: "Space",
    title: "Exploring the Universe Beyond Our Planet",
    description:
      "Missions, discoveries and innovations pushing the boundaries of space exploration.",
    readTime: "6 min read",
    date: "2026-12-16",
    style: "space",
    featured: true,
    body: [
      "Space exploration is no longer limited to a handful of governments. Private launch companies and university teams now fly missions that once seemed out of reach.",
      "Cheaper launches mean more telescopes, more probes and more data about our own solar system and the ones beyond it.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
  {
    slug: "building-a-smarter-connected-world",
    category: "Engineering",
    title: "Building a Smarter, More Connected World",
    description:
      "How sensors, networks and software are changing the way we build cities and machines.",
    readTime: "5 min read",
    date: "2026-12-14",
    style: "engineering",
    featured: true,
    body: [
      "Modern engineering is as much about software as steel. Bridges, factories and power grids now report their own condition in real time.",
      "Connected systems help teams find problems early, but they also create new security responsibilities that engineers must plan for from day one.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
  {
    slug: "the-ai-revolution-is-changing-everything",
    category: "Artificial Intelligence",
    title: "The AI Revolution Is Changing Everything Around Us",
    description:
      "From intelligent machines to everyday applications, explore the technology reshaping our world.",
    readTime: "6 min read",
    date: "2026-12-12",
    style: "ai",
    body: [
      "Everyday apps are quietly gaining AI features: smarter search, instant summaries, better photo editing and voice assistants that actually understand context.",
      "Understanding what these tools can and cannot do is becoming a basic digital skill, much like knowing how to search the web was twenty years ago.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
  {
    slug: "humanitys-next-chapter-beyond-earth",
    category: "Space",
    title: "Humanity's Next Chapter Beyond Earth",
    description:
      "Discover the missions and discoveries pushing the boundaries of space exploration.",
    readTime: "8 min read",
    date: "2026-12-10",
    style: "space",
    body: [
      "Plans for lunar bases and crewed missions to Mars are moving from concept art to engineering schedules, with real budgets and real deadlines.",
      "The hardest problems are not only rockets. Life support, radiation protection and long-term health are just as important for any long stay away from Earth.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
  {
    slug: "engineering-the-machines-of-tomorrow",
    category: "Engineering",
    title: "Engineering the Machines of Tomorrow",
    description:
      "A closer look at the groundbreaking technologies transforming modern engineering.",
    readTime: "5 min read",
    date: "2026-12-08",
    style: "engineering",
    body: [
      "Robotics, new materials and better simulation tools are changing how machines are designed, tested and repaired.",
      "Engineers can now test thousands of designs on a computer before building a single prototype, which saves time, money and materials.",
      "This is placeholder text. Replace it with the real article when the CMS is connected.",
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);
export const getPostsByCategory = (name: string) =>
  posts.filter((p) => p.category === name);

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const symbols: Record<Post["style"], string> = {
  ai: "AI",
  space: "✳",
  engineering: "⌘",
};
