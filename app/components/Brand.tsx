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
      aria-label="TechBlogsDaily homepage"
      onClick={onClick}
    >
      <img
        className="brand-logo"
        src="/branding/techblogsdaily-white-transparent.png"
        alt="TechBlogsDaily"
      />
    </Link>
  );
}
