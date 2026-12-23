import Link from "next/link";

export default function Pagination({
  current,
  previousHref,
  nextHref,
}: {
  current: number;
  previousHref?: string;
  nextHref?: string;
}) {
  if (!previousHref && !nextHref) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {previousHref ? (
        <Link href={previousHref} className="page-step">
          &larr; Previous
        </Link>
      ) : (
        <span className="page-step disabled">&larr; Previous</span>
      )}

      <span className="page-num current" aria-current="page">
        Page {current}
      </span>

      {nextHref ? (
        <Link href={nextHref} className="page-step">
          Next &rarr;
        </Link>
      ) : (
        <span className="page-step disabled">Next &rarr;</span>
      )}
    </nav>
  );
}
