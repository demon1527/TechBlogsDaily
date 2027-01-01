import type { Metadata } from "next";
import PublicArticlePage from "../../../components/PublicArticlePage";
import { SITE_URL } from "../../../lib/site";
import { getPublishedArticles } from "../../../lib/firebase/articles";

type Props = {
  params: Promise<{ slug: string }>;
};

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

// Static Hosting needs a concrete HTML file for every published article.
// This list is refreshed whenever the Firebase site is rebuilt and deployed.
export async function generateStaticParams() {
  // CI can validate the static build without production credentials. The actual
  // Firebase deployment command must be run with the six VITE_FIREBASE_* values.
  if (import.meta.env.VITE_SKIP_FIREBASE_PRERENDER === "true" || !import.meta.env.VITE_FIREBASE_API_KEY || !import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return [{ slug: "__static-export-placeholder__" }];
  }
  const articles = await getPublishedArticles();
  const routes = articles.map((article) => ({ slug: article.slug })).filter((item) => item.slug);
  return routes.length ? routes : [{ slug: "__static-export-placeholder__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = titleFromSlug(slug);
  const canonicalUrl = SITE_URL + "/blog/" + encodeURIComponent(slug);

  return {
    title,
    description: "Read technology, science and innovation stories on TechBlogsDaily.",
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title,
      description: "Read technology, science and innovation stories on TechBlogsDaily.",
    },
    twitter: {
      card: "summary",
      title,
      description: "Read technology, science and innovation stories on TechBlogsDaily.",
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  return <PublicArticlePage slug={slug} />;
}
