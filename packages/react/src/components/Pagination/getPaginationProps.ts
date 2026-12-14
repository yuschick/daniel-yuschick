import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Pagination.module.css';
import type {
  GetPaginationPropsOptions,
  GetPaginationPropsReturn,
} from './Pagination.types';

const SCOPE = 'Pagination';

/**
 * Turns both numbers into ones every link can use, since they can come from a
 * URL: fractions round down, a page outside the list moves to the nearest one,
 * and a count that isn't finite is no pages (D10).
 */
function resolvePages({
  currentPage,
  pageCount,
}: Pick<GetPaginationPropsOptions, 'currentPage' | 'pageCount'>): Pick<
  GetPaginationPropsReturn,
  'resolvedCurrentPage' | 'resolvedPageCount'
> {
  const resolvedPageCount = Number.isFinite(pageCount)
    ? Math.floor(pageCount)
    : 0;
  // An empty list is still on page 1.
  const lastPage = Math.max(resolvedPageCount, 1);
  const resolvedCurrentPage = Number.isNaN(currentPage)
    ? 1
    : Math.min(Math.max(Math.floor(currentPage), 1), lastPage);

  if (resolvedCurrentPage !== currentPage || resolvedPageCount !== pageCount) {
    logger.warn({
      message: `Pagination needs a whole pageCount and a whole currentPage from 1 to pageCount, but got a currentPage of ${String(currentPage)} and a pageCount of ${String(pageCount)}. It uses page ${String(resolvedCurrentPage)} of ${String(resolvedPageCount)} instead.`,
      scope: SCOPE,
    });
  }

  return { resolvedCurrentPage, resolvedPageCount };
}

/**
 * Holds the page numbers, the links' props and the prop merging for a
 * Pagination (RX-09), which isn't exported from `index.ts`. It's a plain
 * function, not a hook, because it calls no React hook, so Pagination can
 * render on the server (D12).
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the `<nav>` and each link, the resolved numbers and the status.
 */
export function getPaginationProps({
  ariaLabel,
  currentPage,
  getHref,
  htmlAttributes,
  linkAs,
  pageCount,
}: GetPaginationPropsOptions): GetPaginationPropsReturn {
  const { resolvedCurrentPage, resolvedPageCount } = resolvePages({
    currentPage,
    pageCount,
  });

  const internalProps = {
    'aria-label': ariaLabel,
    className: styles.pagination,
  } satisfies React.ComponentPropsWithoutRef<'nav'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Pagination.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    navProps: mergedProps,
    nextLinkProps:
      resolvedCurrentPage < resolvedPageCount
        ? {
            as: linkAs,
            href: getHref({ page: resolvedCurrentPage + 1 }),
            intent: 'subtle',
            rel: 'next',
            size: 's',
            variant: 'outlined',
          }
        : undefined,
    pageLinksProps: Array.from(
      { length: resolvedPageCount },
      (_page, index) => {
        const page = index + 1;
        const isCurrent = page === resolvedCurrentPage;
        return {
          'aria-current': isCurrent ? 'page' : undefined,
          // It contains the visible number, so the name matches the label (WCAG 2.5.3).
          'aria-label': `Page ${String(page)}`,
          as: linkAs,
          children: String(page),
          href: getHref({ page }),
          intent: isCurrent ? 'strong' : 'subtle',
          size: 's',
          variant: isCurrent ? 'filled' : 'ghost',
        };
      },
    ),
    previousLinkProps:
      resolvedCurrentPage > 1
        ? {
            as: linkAs,
            href: getHref({ page: resolvedCurrentPage - 1 }),
            intent: 'subtle',
            rel: 'prev',
            size: 's',
            variant: 'outlined',
          }
        : undefined,
    resolvedCurrentPage,
    resolvedPageCount,
    statusText: `Page ${String(resolvedCurrentPage)} of ${String(resolvedPageCount)}`,
  };
}
