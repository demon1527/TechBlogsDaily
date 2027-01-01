import type { Metadata } from "next";
import PublicCategoryRoute from "../../../components/PublicCategoryRoute";
import { SITE_URL } from "../../../lib/site";
import { getCategories } from "../../../lib/firebase/categories";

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

// Pre-render current topics. Rebuild the static site after adding or renaming a topic.
export async function generateStaticParams() {
  if (import.meta.env.VITE_SKIP_FIREBASE_PRERENDER === "true" || !import.meta.env.VITE_FIREBASE_API_KEY || !import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return [{ slug: "__static-export-placeholder__" }];
  }
  const categories = await getCategories();
  const routes = categories.map((category) => ({ slug: category.slug })).filter((item) => item.slug);
  return routes.length ? routes : [{ slug: "__static-export-placeholder__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = titleFromSlug(slug);

  return {
    title,
    description: "Browse " + title.toLowerCase() + " stories and articles on TechBlogsDaily.",
    alternates: {
      canonical: SITE_URL + "/category/" + encodeURIComponent(slug),
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  return <PublicCategoryRoute slug={slug} />;
}
