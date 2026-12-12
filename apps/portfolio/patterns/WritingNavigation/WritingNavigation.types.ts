import type { SiteLink } from '@portfolio-content/site';

export interface WritingNavigationProps {
  /** The archive's link, an ancestor of every other view's path (writing D4). */
  articles: SiteLink;
  /** The books view's link. */
  books: SiteLink;
  /** The landmark's name, such as "Writing". */
  label: string;
}
