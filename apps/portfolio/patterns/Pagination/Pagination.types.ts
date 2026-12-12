export interface PaginationPageOptions {
  /** A page, from 1. */
  page: number;
}

export interface PaginationProps {
  /** The page being shown, from 1. */
  currentPage: number;
  /** A page's link. Each page needs a URL of its own. */
  getHref: (options: PaginationPageOptions) => string;
  /** The landmark's name, such as "Articles pages". */
  label: string;
  /** The link to the page before, which holds newer items. */
  newerLabel: string;
  /** The link to the page after, which holds older items. */
  olderLabel: string;
  /** How many pages there are. With one, nothing renders. */
  pageCount: number;
}
