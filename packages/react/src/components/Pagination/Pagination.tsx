import { ArrowLeftIcon, ArrowRightIcon } from '@dy/icons/react';

import { Anchor } from '../Anchor';
import { Typography } from '../Typography';
import { getPaginationProps } from './getPaginationProps';
import type { PaginationProps } from './Pagination.types';
import { PaginationRow } from './PaginationRow';

/**
 * Links between the pages of a long list: the page before, the page numbers
 * and the page after. The numbers that don't fit collapse into an ellipsis that
 * says which pages it skips, and in a narrow container they become a status.
 *
 * Every page needs its own URL. Pagination works in a Server Component, and
 * with one page or none it renders nothing.
 *
 * @example
 * <Pagination
 *   aria-label="Articles pages"
 *   currentPage={2}
 *   getHref={({ page }) => `/articles/page/${page}`}
 *   linkAs={Link}
 *   pageCount={12}
 * />
 */
export const Pagination = function Pagination({
  ref: externalRef,
  'aria-label': ariaLabel,
  currentPage,
  getHref,
  linkAs = 'a',
  nextText = 'Next',
  pageCount,
  previousText = 'Previous',
  ...htmlAttributes
}: PaginationProps) {
  const {
    navProps,
    nextLinkProps,
    pageLinksProps,
    previousLinkProps,
    resolvedCurrentPage,
    resolvedPageCount,
    statusText,
  } = getPaginationProps({
    ariaLabel,
    currentPage,
    getHref,
    htmlAttributes,
    linkAs,
    pageCount,
  });

  // There's nowhere to go, and an empty landmark is noise (D11).
  if (resolvedPageCount <= 1) {
    return null;
  }

  return (
    <nav ref={externalRef} {...navProps}>
      <PaginationRow
        currentPage={resolvedCurrentPage}
        nextLink={
          nextLinkProps ? (
            <Anchor iconTrailing={ArrowRightIcon} {...nextLinkProps}>
              {nextText}
            </Anchor>
          ) : null
        }
        pageLinks={pageLinksProps.map(({ children, ...pageLinkProps }) => (
          <Anchor key={children} {...pageLinkProps}>
            {children}
          </Anchor>
        ))}
        previousLink={
          previousLinkProps ? (
            <Anchor iconLeading={ArrowLeftIcon} {...previousLinkProps}>
              {previousText}
            </Anchor>
          ) : null
        }
        status={
          <Typography intent="subtle" size="s">
            {statusText}
          </Typography>
        }
      />
    </nav>
  );
};
