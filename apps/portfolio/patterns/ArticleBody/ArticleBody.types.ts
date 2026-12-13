import type { ArticleEntry } from '@portfolio-content/articles';

export interface ArticleBodyProps {
  article: ArticleEntry;
  /**
   * Whether another Section on the page surface follows, whose padding would
   * otherwise add to this band's own (home-shell D13).
   */
  leadsSection: boolean;
}
