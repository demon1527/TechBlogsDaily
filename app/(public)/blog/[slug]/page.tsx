import type { Metadata } from "next";
import PublicArticlePage from "../../../components/PublicArticlePage";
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
