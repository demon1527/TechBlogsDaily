import type { Metadata } from "next";
import PageHero from "../../components/PageHero";
import SubmitArticleForm from "../../components/SubmitArticleForm";
import { SITE_URL } from "../../lib/site";

export const metadata: Metadata = {
  title: "Submit Your Blog",
  description:
    "Submit an original article to TechBlogsDaily for editorial review and paid publishing consideration.",
  alternates: { canonical: SITE_URL + "/submit-article" },
  openGraph: {
    title: "Submit Your Blog | TechBlogsDaily",
    description:
      "Send your original article to the TechBlogsDaily editorial team for review.",
    url: SITE_URL + "/submit-article",
    type: "website",
  },
};

export default function SubmitArticlePage() {
  return (
    <main>
      <PageHero
        eyebrow="WRITE FOR US"
        title="Submit Your Blog"
        description="Share your article with the TechBlogsDaily editorial team."
        adName="submit-hero"
      />
      <SubmitArticleForm />
    </main>
  );
}
