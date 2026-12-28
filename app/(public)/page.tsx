import HomeLatestSection from "../components/HomeLatestSection";
import NewsletterForm from "../components/NewsletterForm";

function Newsletter() {
  return (
    <section className="newsletter">
      <div>
        <span className="section-label">STAY IN THE LOOP</span>

        <h2>
          Stay ahead of
          <br />
          what's next.
        </h2>

        <p>
          The latest discoveries, ideas and technology stories.
          All in one place.
        </p>
      </div>

      <NewsletterForm />
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <HomeLatestSection />
      <Newsletter />
    </main>
  );
}