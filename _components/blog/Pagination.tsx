// src/templates/saas/(seoghost)/_components/blog/Pagination.tsx
import Link from 'next/link';

import type { Messages } from '../../_i18n/messages';
import { blogPagePath } from '../../_lib/format';

type Props = {
  currentPage: number;
  totalPages: number;
  /** Path of the listing, e.g. /blog. */
  basePath: string;
  t: Messages;
  /** In-app preview: it has no /page/{n} route and paginates with ?page=. */
  queryLinks?: boolean;
};

/** First, last and the neighbors of the current page, with gaps marked as null. */
function visiblePages(current: number, total: number): (number | null)[] {
  const wanted = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result: (number | null)[] = [];
  wanted.forEach((page, index) => {
    if (index > 0 && page - wanted[index - 1] > 1) result.push(null);
    result.push(page);
  });
  return result;
}

// The active page is styled through aria-current="page" (recipe .sg-pagination-item).
const linkClass = 'sg-pagination-item';

// Real links (not a "load more" button) so search engines can follow them.
export default function Pagination({ currentPage, totalPages, basePath, t, queryLinks = false }: Props) {
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) => (queryLinks && page > 1 ? `${basePath}?page=${page}` : blogPagePath(basePath, page));

  return (
    <nav aria-label="Pagination" className="sg-pagination mt-16 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link
          href={hrefFor(currentPage - 1)}
          rel="prev"
          className={linkClass}
        >
          {t.previous}
        </Link>
      ) : null}

      {visiblePages(currentPage, totalPages).map((page, index) =>
        page === null ? (
          <span key={`gap-${index}`} className="sg-faint px-1" aria-hidden="true">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={hrefFor(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={linkClass}
          >
            {page}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link
          href={hrefFor(currentPage + 1)}
          rel="next"
          className={linkClass}
        >
          {t.next}
        </Link>
      ) : null}
    </nav>
  );
}
