import Link from "next/link";

export default function Brand({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      className={`brand ${className}`.trim()}
      aria-label="TechPulse homepage"
      onClick={onClick}
    >
      <img
        className="brand-logo"
        src="/logo-192.png"
        alt=""
        width={46}
        height={46}
      />
      <span className="brand-name">
        Tech<span>Pulse</span>
      </span>
    </Link>
  );
}
