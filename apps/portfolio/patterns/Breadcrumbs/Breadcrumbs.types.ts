/** A page above the current one. */
export interface BreadcrumbLink {
  href: string;
  /** In sentence case: CSS uppercases it (A11Y-15). */
  label: string;
}

export interface BreadcrumbsProps {
  /** The pages above the current one, from the top down. */
  ancestors: BreadcrumbLink[];
  /**
   * The current page's name, which is text, not a link. Left out where the
   * page's title right below says it, such as an article's (article, Changed).
   */
  current?: string;
}
