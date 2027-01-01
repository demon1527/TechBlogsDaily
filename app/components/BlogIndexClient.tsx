"use client";

import { useEffect, useState } from "react";
import type { ArticleCursor } from "../lib/firebase/articles";
import BlogFolders from "./BlogFolders";
import PublicBlogPage from "./PublicBlogPage";

type BlogRouteState = {
  initialPage: number;
  afterCursor?: ArticleCursor;
  beforeCursor?: ArticleCursor;
};

function parseCursor(time: string | null, id: string | null): ArticleCursor | undefined {
  const publishedAt = Number(time);
  if (!Number.isSafeInteger(publishedAt) || publishedAt <= 0 || !id || id.length > 1500) {
    return undefined;
  }
  return { publishedAt, id };
}

export default function BlogIndexClient() {
  const [route, setRoute] = useState<BlogRouteState>({ initialPage: 1 });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const afterCursor = parseCursor(params.get("afterTime"), params.get("afterId"));
    const beforeCursor = afterCursor
      ? undefined
      : parseCursor(params.get("beforeTime"), params.get("beforeId"));
    const requestedPage = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
    setRoute({
      initialPage: afterCursor || beforeCursor ? Math.max(2, requestedPage) : 1,
      afterCursor,
      beforeCursor,
    });
  }, []);

  return (
    <>
      <BlogFolders />
      <PublicBlogPage
        initialPage={route.initialPage}
        afterCursor={route.afterCursor}
        beforeCursor={route.beforeCursor}
      />
    </>
  );
}
