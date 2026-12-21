import Link from "next/link";

export default function BackButton({ label = "Back to home" }: { label?: string }) {
  return (
    <Link href="/" className="back-button">
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}
