import type { Metadata } from "next";
import BlogCategoryFolder from "../../../components/BlogCategoryFolder";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: `${slug.replace(/-/g, " ")} Blogs`,
    description: `Explore articles about ${slug.replace(/-/g, " ")} on TechBlogsDaily.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;

  return <BlogCategoryFolder slug={slug} />;
}