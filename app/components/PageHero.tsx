import BackButton from "./BackButton";
import AdSlot from "./AdSlot";

export default function PageHero({
  eyebrow,
  title,
  description,
  adName,
  showBackButton = true,
}: {
  eyebrow: string;
  title: string;
  description: string;
  adName: string;
  showBackButton?: boolean;
}) {
  return (
    <section className="page-hero page-hero-with-ad">
      <div className="page-hero-layout">
        <div className="page-hero-copy">
          {showBackButton && <BackButton />}
          <span className="section-label">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <div className="page-hero-ad">
          <AdSlot name={adName} height={250} />
        </div>
      </div>
    </section>
  );
}
