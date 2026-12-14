import type { ArticleChange } from '@portfolio-content/articles';

export interface ArticleNoteProps {
  change: ArticleChange;
  /**
   * What names the change's code and its copy button, counted with the
   * article's other code, such as "CSS code 3" (article D18). Only a change
   * with code needs one.
   */
  codeLabel?: string;
  /** An ISO 8601 date: its update's. */
  date: string;
}
