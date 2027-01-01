import type { Metadata } from "next";
import PublicBlogPage from "../../components/PublicBlogPage";
import BlogFolders from "../../components/BlogFolders";
import type { ArticleCursor } from "../../lib/firebase/articles";
import { SITE_URL } from "../../lib/site";

type SearchParams = {
  page?: string;
  afterTime?: string;
  afterId?: string;
  beforeTime?: string;
  beforeId?: string;
};

function parseCursor(time?: string, id?: string): ArticleCursor | undefined {
  const publishedAt = Number(time);

  if (
    !Number.isSafeInteger(publishedAt) ||
    publishedAt <= 0 ||
    !id ||
    id.length > 1500
  ) {
    return undefined;
  }

  return { publishedAt, id };
}

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
  alternates: { canonical: SITE_URL + "/blog" },
  openGraph: {
    title: "TechBlogsDaily Blogs",
    description:
      "Every technology, science and innovation story published on TechBlogsDaily, newest first.",
    url: SITE_URL + "/blog",
    type: "website",
  },
};

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const afterCursor = parseCursor(params.afterTime, params.afterId);
  const beforeCursor = afterCursor
    ? undefined
    : parseCursor(params.beforeTime, params.beforeId);
  const hasCursor = Boolean(afterCursor || beforeCursor);
  const requestedPage = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const initialPage = hasCursor ? Math.max(2, requestedPage) : 1;

  return (
    <>
      <BlogFolders />
      <PublicBlogPage
        initialPage={initialPage}
        afterCursor={afterCursor}
        beforeCursor={beforeCursor}
      />
    </>
  );
}
