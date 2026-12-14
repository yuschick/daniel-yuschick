'use client';

import { VisuallyHidden } from '@package-internal/components/VisuallyHidden';
import { cx } from '@package-internal/utils/cx';

import { Typography } from '../Typography';
import styles from './Pagination.module.css';
import type { PaginationRowProps } from './Pagination.types';
import { usePaginationRow } from './usePaginationRow';

/**
 * The client part of a Pagination, which shows as many of the page links as
 * fit. It gets every link as an element, because a Server Component can't pass
 * it `getHref` or `linkAs` (D12). Internal: not exported from `index.ts`.
 */
export const PaginationRow = function PaginationRow({
  currentPage,
  nextLink,
  pageLinks,
  previousLink,
  status,
}: PaginationRowProps) {
  const pageCount = pageLinks.length;
  const { lastItemRef, nextSlotRef, pageRange, previousSlotRef, rowRef } =
    usePaginationRow({ currentPage, pageCount });

  return (
    <div ref={rowRef} className={styles.row}>
      <div ref={previousSlotRef} className={styles.slot}>
        {previousLink}
      </div>
      {/* The reset hides the markers of a list with role="list", and the role
          keeps its list semantics in Safari (A11Y-03). */}
      <ol className={styles.list} role="list">
        {pageRange.map((item) =>
          typeof item === 'number' ? (
            <li
              key={item}
              ref={item === pageCount ? lastItemRef : undefined}
              className={cx(styles.item, styles.page)}
            >
              {pageLinks[item - 1]}
            </li>
          ) : (
            <li
              key={item.to < currentPage ? 'skipped-start' : 'skipped-end'}
              className={cx(styles.item, styles.skipped)}
            >
              <Typography
                aria-hidden="true"
                as="span"
                intent="subtle"
                size="s"
                weight="strong"
              >
                …
              </Typography>
              <VisuallyHidden>
                {`Skipped pages ${String(item.from)} to ${String(item.to)}`}
              </VisuallyHidden>
            </li>
          ),
        )}
      </ol>
      <div className={styles.status}>{status}</div>
      <div ref={nextSlotRef} className={cx(styles.slot, styles.next)}>
        {nextLink}
      </div>
    </div>
  );
};
