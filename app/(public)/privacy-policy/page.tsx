import type { Metadata } from "next";
import ContactEmail from "../../components/ContactEmail";
import PageHero from "../../components/PageHero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How TechBlogsDaily collects, uses and protects information, including advertising cookies.",
};

export default function PrivacyPolicy() {
  return (
    <main>
      <PageHero
        eyebrow="LEGAL"
        title="Privacy Policy"
        description="Last updated: December 24, 2026"
        adName="privacy-hero"
      />

      <div className="prose page-prose">
        <p>
          This policy explains what information TechBlogsDaily ("we", "us") collects
          when you visit our website and how we use it.
        </p>

        <h2>Information we collect</h2>
        <p>
          We do not require you to create an account to read our stories. Like
          most websites, our servers automatically record technical data such as
          your IP address, browser type, device type, pages visited and the time
          of your visit. If you contact us or subscribe to our newsletter, we
          also receive the email address you provide.
        </p>

        <h2>Newsletter subscriptions</h2>
        <p>
          If you subscribe, we store the email address you provide and the date
          you joined so we can maintain the subscriber list and prevent duplicate
          signups. Subscriber records are not publicly accessible. Newsletter
          campaign delivery is not currently connected to an email provider.
          You can request that we unsubscribe or delete your address by emailing
          us at the contact address below.
        </p>

        <h2>Article submission applications</h2>
        <p>
          If you apply to publish an article, we store the name and email address
          you provide, the article title, selected topic, submitted text and
          submission time. Administrators can access these applications to
          review the content and contact you about editorial feedback and
          possible publishing terms. Submitting an application does not
          automatically publish your article. The form does not collect payment
          card or banking details.
        </p>

        <h2>How we use information</h2>
        <p>
          We use this information to run and secure the site, understand which
          stories are useful, respond to messages and send the newsletter if you
          asked for it.
        </p>

        <h2>Cookies and advertising</h2>
        <p>
          We use cookies to make the site work and to measure traffic. When advertising
          placements are enabled, we may show ads from Google AdSense. Google, as a third-party vendor, uses
          cookies to serve ads on our site. Google's use of advertising cookies
          enables it and its partners to serve ads based on your visits to our
          site and other sites on the internet.
        </p>
        <p>
          You can opt out of personalized advertising by visiting{" "}
          <a className="inline-link" href="https://adssettings.google.com" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          . You can also opt out of some third-party vendors' use of cookies
          for personalized advertising at{" "}
          <a className="inline-link" href="https://www.aboutads.info" rel="noopener noreferrer">
            aboutads.info
          </a>
          . You can also block or delete cookies in your browser settings.
        </p>

        <h2>Third-party links</h2>
        <p>
          Our stories may link to other websites. We are not responsible for
          their content or privacy practices.
        </p>

        <h2>Children</h2>
        <p>
          TechBlogsDaily is not directed at children under 13, and we do not knowingly
          collect their personal information.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask us to delete the email address you gave us, or to tell you
          what we hold about you, by emailing us at the address below.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If we change this policy, we will update the date at the top of this
          page.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Email{" "}
          <ContactEmail />
          .
        </p>
      </div>
    </main>
  );
}

