import type { Metadata } from "next";
import PublicArticlePage from "../../../components/PublicArticlePage";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug} | TechBlogsDaily`,
    description: "Read the latest technology stories on TechBlogsDaily.",
    openGraph: { title: `${slug} | TechBlogsDaily`, type: "article" },
  };
}

export default async function PostPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return <PublicArticlePage slug={slug} searchTerm={query.q ?? ""} />;
}
