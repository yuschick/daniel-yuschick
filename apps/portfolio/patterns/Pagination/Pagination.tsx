import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowLeftIcon, ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Typography } from '@dy/react';

import styles from './Pagination.module.css';
import type { PaginationProps } from './Pagination.types';

/**
 * Links between the pages of a list, newest first (writing, Pagination). It's
 * links only, so it works without JavaScript and each page can be shared. On
 * the first and last page the missing link keeps its slot, so the numbers
 * stay centred. Once the container is narrow, they become "Page 1 of 2".
 */
export const Pagination = function Pagination({
  currentPage,
  getHref,
  label,
  newerLabel,
  olderLabel,
  pageCount,
}: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const pages = Array.from({ length: pageCount }, (_page, index) => index + 1);

  return (
    <nav aria-label={label} className={styles.pagination}>
      <div className={styles.row}>
        <div className={styles.newer}>
          {currentPage > 1 && (
            <Anchor
              as={Link}
              href={getHref({ page: currentPage - 1 })}
              iconLeading={ArrowLeftIcon}
              intent="subtle"
              rel="prev"
              size="s"
              variant="outlined"
            >
              {newerLabel}
            </Anchor>
          )}
        </div>
        <ol className={cx('cluster', styles.pages)} role="list">
          {pages.map((page) => {
            const isCurrent = page === currentPage;

            return (
              <li key={page}>
                <Anchor
                  aria-current={isCurrent ? 'page' : undefined}
                  aria-label={`Page ${String(page)}`}
                  as={Link}
                  href={getHref({ page })}
                  intent={isCurrent ? 'strong' : 'subtle'}
                  size="s"
                  variant={isCurrent ? 'filled' : 'ghost'}
                >
                  {String(page)}
                </Anchor>
              </li>
            );
          })}
        </ol>
        <div className={styles.status}>
          <Typography intent="subtle" size="s">
            {`Page ${String(currentPage)} of ${String(pageCount)}`}
          </Typography>
        </div>
        <div className={styles.older}>
          {currentPage < pageCount && (
            <Anchor
              as={Link}
              href={getHref({ page: currentPage + 1 })}
              iconTrailing={ArrowRightIcon}
              intent="subtle"
              rel="next"
              size="s"
              variant="outlined"
            >
              {olderLabel}
            </Anchor>
          )}
        </div>
      </div>
    </nav>
  );
};
