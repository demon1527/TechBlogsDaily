import type { Metadata } from "next";
import PublicCategoryRoute from "../../../components/PublicCategoryRoute";
import { getCategoryBySlug } from "../../../lib/firebase/categories";
import { SITE_URL } from "../../../lib/site";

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

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const category = await getCategoryBySlug(slug);
    const title = category?.name ?? titleFromSlug(slug);

    return {
      title,
      description: "Browse " + title.toLowerCase() + " stories and articles on TechBlogsDaily.",
      alternates: {
        canonical: SITE_URL + "/category/" + encodeURIComponent(slug),
      },
      ...(category ? {} : { robots: { index: false, follow: false } }),
    };
  } catch (error) {
    console.error("Category metadata lookup failed:", error);

    return {
      title: titleFromSlug(slug),
      description: "Browse technology and science topics on TechBlogsDaily.",
    };
  }
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  return <PublicCategoryRoute slug={slug} />;
}
