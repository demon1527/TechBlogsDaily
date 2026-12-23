import Link from "next/link";

export default function Pagination({
  current,
  pages,
  basePath,
}: {
  current: number;
  pages: number;
  basePath: string;
}) {
  if (pages <= 1) return null;

  const href = (n: number) => (n === 1 ? basePath : `${basePath}?page=${n}`);
  const numbers = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Pagination">
      {current > 1 ? (
        <Link href={href(current - 1)} className="page-step">
          &larr; Previous
        </Link>
      ) : (
        <span className="page-step disabled">&larr; Previous</span>
      )}

      {numbers.map((n) =>
        n === current ? (
          <span key={n} className="page-num current" aria-current="page">
            {n}
          </span>
        ) : (
          <Link key={n} href={href(n)} className="page-num">
            {n}
          </Link>
        ),
      )}

      {current < pages ? (
        <Link href={href(current + 1)} className="page-step">
          Next &rarr;
        </Link>
      ) : (
        <span className="page-step disabled">Next &rarr;</span>
      )}
    </nav>
  );
}
