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
        <a href={previousHref} className="page-step">
          &larr; Previous
        </a>
      ) : (
        <span className="page-step disabled">&larr; Previous</span>
      )}

      <span className="page-num current" aria-current="page">
        Page {current}
      </span>

      {nextHref ? (
        <a href={nextHref} className="page-step">
          Next &rarr;
        </a>
      ) : (
        <span className="page-step disabled">Next &rarr;</span>
      )}
    </nav>
  );
}
