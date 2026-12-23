import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../../components/PageHero";
import ContactEmail from "../../components/ContactEmail";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the TechBlogsDaily website.",
};

export default function Terms() {
  return (
    <main>
      <PageHero
        eyebrow="LEGAL"
        title="Terms & Conditions"
        description="Last updated: December 24, 2026"
        adName="terms-hero"
      />

      <div className="prose page-prose">
        <p>
          By using the TechBlogsDaily website, you agree to these terms. If you do
          not agree, please do not use the site.
        </p>

        <h2>Using the website</h2>
        <p>
          You may read and share our stories for personal, non-commercial use.
          You agree not to misuse the site, attempt to break or overload it, or
          collect its content automatically in bulk.
        </p>

        <h2>Content and copyright</h2>
        <p>
          The articles, images, logos and design on this site belong to
          TechBlogsDaily or its licensors and are protected by copyright. You may
          quote short excerpts with a clear link back to the original story. You
          may not republish full articles without our written permission.
        </p>

        <h2>Article submissions and paid publishing</h2>
        <p>
          When you submit an article, you confirm that the work is original or
          that you have permission to submit it and that it does not knowingly
          infringe another person's rights. Sending an application does not
          guarantee acceptance or publication. Our editorial team may review,
          decline or request changes to a submission.
        </p>
        <p>
          If we are interested in publishing your article, the publishing fee,
          scope, timing and any required content-use permission will be agreed
          with you separately in writing before payment or publication. The
          submission form does not process payments, and an article is not
          published automatically after it is submitted or approved. You may
          contact us to withdraw an application that has not yet been published.
        </p>

        <h2>Accuracy of information</h2>
        <p>
          We work hard to be accurate, but technology and science news changes
          quickly. Our stories are for general information only and are not
          professional, legal, medical or financial advice.
        </p>

        <h2>Third-party links and advertising</h2>
        <p>
          Our site may link to other websites and may display advertising, including
          ads served by Google AdSense. We do not control third-party websites or
          advertisers and are not responsible for their content or practices. See
          our <Link className="inline-link" href="/privacy-policy">Privacy Policy</Link>{" "}
          for how advertising cookies work.
        </p>

        <h2>No warranty</h2>
        <p>
          The website is provided "as is" and "as available". We do not promise
          that it will always be available, error-free or free of harmful
          components.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the fullest extent allowed by law, TechBlogsDaily is not liable for
          any loss or damage that results from using the site or relying on its
          content.
        </p>

        <h2>Changes</h2>
        <p>
          We may update these terms from time to time. The date at the top of
          this page shows when they last changed. Continuing to use the site
          after a change means you accept the new terms.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <ContactEmail />
          .
        </p>
      </div>
    </main>
  );
}
