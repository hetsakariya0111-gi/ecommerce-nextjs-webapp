import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  // The current query string with the page param stripped out.
  baseQuery: string;
}

export default function Pagination({ page, totalPages, baseQuery }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  function hrefFor(target: number): string {
    const params = new URLSearchParams(baseQuery);
    if (target > 1) {
      params.set("page", String(target));
    } else {
      params.delete("page");
    }
    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  }

  const linkClass =
    "rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100";
  const disabledClass =
    "rounded-md border border-neutral-200 px-3 py-1.5 text-sm text-neutral-300";

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}>
          Previous
        </Link>
      ) : (
        <span className={disabledClass}>Previous</span>
      )}

      <span className="text-sm text-neutral-500">
        Page {page} of {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>
          Next
        </Link>
      ) : (
        <span className={disabledClass}>Next</span>
      )}
    </nav>
  );
}
