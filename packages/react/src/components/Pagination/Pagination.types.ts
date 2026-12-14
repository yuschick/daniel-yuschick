import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

import type { AnchorProps } from '../Anchor';
import type { PageRangeItem } from './getPageRange';

/**
 * The native attributes the landmark accepts. Pagination sets its role, its
 * name and its content (D5).
 */
type PaginationHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
>;

export interface PaginationProps extends PaginationHTMLAttributes {
  /** What the landmark holds, such as "Articles pages" (D5). */
  'aria-label': string;
  /** The page being shown, a whole number from 1. */
  currentPage: number;
  /** Returns a page's URL. */
  getHref: (options: { page: number }) => string;
  /**
   * What every link renders as: Anchor's own `<a>`, or a component such as the
   * app's router link. A component must render an `<a href>` that receives
   * every prop, and be declared once at module level (D4, anchor/D39).
   */
  linkAs?: AnchorProps['as'];
  /** The label of the link to the page after. */
  nextText?: string;
  /** How many pages there are, a whole number. With 1 or fewer, nothing renders (D11). */
  pageCount: number;
  /** The label of the link to the page before. */
  previousText?: string;
  ref?: React.Ref<HTMLElement>;
}

/** What every link in a Pagination has in common (D2). */
interface PaginationLinkProps {
  as: NonNullable<PaginationProps['linkAs']>;
  href: string;
  size: 's';
}

/** The Anchor props of one page's link. */
interface PaginationPageLinkProps extends PaginationLinkProps {
  'aria-current': 'page' | undefined;
  'aria-label': string;
  /** The page's number, which is also the link's key. */
  children: string;
  intent: 'strong' | 'subtle';
  variant: 'filled' | 'ghost';
}

/** The Anchor props of the previous or the next link, without its label and icon. */
interface PaginationSideLinkProps extends PaginationLinkProps {
  intent: 'subtle';
  rel: 'next' | 'prev';
  variant: 'outlined';
}

export interface GetPaginationPropsOptions extends Pick<
  PaginationProps,
  'currentPage' | 'getHref' | 'pageCount'
> {
  ariaLabel: string;
  htmlAttributes: PaginationHTMLAttributes;
  linkAs: NonNullable<PaginationProps['linkAs']>;
}

export interface GetPaginationPropsReturn {
  /** The `<nav>`'s finished props. */
  navProps: React.ComponentPropsWithoutRef<'nav'>;
  /** `undefined` on the last page, which has no next link. */
  nextLinkProps: PaginationSideLinkProps | undefined;
  /** One entry for each page, in order. */
  pageLinksProps: PaginationPageLinkProps[];
  /** `undefined` on the first page, which has no previous link. */
  previousLinkProps: PaginationSideLinkProps | undefined;
  /** `currentPage` as a whole number from 1 to `resolvedPageCount` (D10). */
  resolvedCurrentPage: number;
  /** `pageCount` as a whole number, or 0 when it isn't finite (D10). */
  resolvedPageCount: number;
  /** What the narrow layout shows instead of the page links (D13). */
  statusText: string;
}

export interface PaginationRowProps {
  /** The resolved page, so it's always one of `pageLinks`. */
  currentPage: number;
  /** The next link, or `null` on the last page. */
  nextLink: React.ReactElement | null;
  /** One link for each page, in order, each keyed by its page (D12). */
  pageLinks: React.ReactElement[];
  /** The previous link, or `null` on the first page. */
  previousLink: React.ReactElement | null;
  status: React.ReactElement;
}

export interface UsePaginationRowOptions {
  currentPage: number;
  pageCount: number;
}

export interface UsePaginationRowReturn {
  /** The last page's `<li>`, whose width is the width of one slot (D7). */
  lastItemRef: React.RefObject<HTMLLIElement | null>;
  nextSlotRef: React.RefObject<HTMLDivElement | null>;
  /** The pages and ellipses that fit, in order. */
  pageRange: PageRangeItem[];
  previousSlotRef: React.RefObject<HTMLDivElement | null>;
  rowRef: React.RefObject<HTMLDivElement | null>;
}
