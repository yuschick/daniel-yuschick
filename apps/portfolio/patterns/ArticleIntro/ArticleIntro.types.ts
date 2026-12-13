import type { ArticleEntry } from '@portfolio-content/articles';
import type { ReactNode } from 'react';

export interface ArticleIntroProps {
  article: ArticleEntry;
  /** What follows the TL;DR, such as the article's tools. */
  children?: ReactNode;
}
