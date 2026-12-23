import type { Metadata } from "next";
import PublicArticlePage from "../../../components/PublicArticlePage";
import { getPublishedArticleBySlug } from "../../../lib/firebase/articles";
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
    const article = await getPublishedArticleBySlug(slug);

    if (!article) {
      return {
        title: titleFromSlug(slug),
        description: "This TechBlogsDaily story is unavailable.",
        robots: { index: false, follow: false },
      };
    }

    const canonicalUrl = SITE_URL + "/blog/" + encodeURIComponent(article.slug);
    const image = article.imageUrl ? [article.imageUrl] : undefined;
    const author = article.author || "TechBlogsDaily Editorial";

    return {
      title: article.title,
      description: article.description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "article",
        url: canonicalUrl,
        title: article.title,
        description: article.description,
        images: image,
        publishedTime: article.publishedAt?.toISOString(),
        modifiedTime: article.updatedAt?.toISOString(),
        authors: [author],
      },
      twitter: {
        card: article.imageUrl ? "summary_large_image" : "summary",
        title: article.title,
        description: article.description,
        images: image,
      },
    };
  } catch (error) {
    console.error("Article metadata lookup failed:", error);

    return {
      title: titleFromSlug(slug),
      description: "Read technology, science and innovation stories on TechBlogsDaily.",
    };
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  return <PublicArticlePage slug={slug} />;
}
