import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PublicCategoryPage from "../../../components/PublicCategoryPage";
import { getCategory } from "../../../lib/posts";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  return {
    title: category.name,
    description: `Stories about ${category.name.toLowerCase()} on TechBlogsDaily.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    notFound();
  }

  return (
    <PublicCategoryPage
      categoryName={category.name}
      categorySlug={category.slug}
    />
  );
}