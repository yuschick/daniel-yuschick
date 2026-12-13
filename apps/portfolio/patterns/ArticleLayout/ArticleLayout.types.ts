import type { ArticleEntry } from '@portfolio-content/articles';
import type { ReactNode } from 'react';

export interface ArticleLayoutProps {
  article: ArticleEntry;
  /** What follows the article in its column, such as its talk. */
  children?: ReactNode;
}

export interface ArticleToolsProps {
  article: ArticleEntry;
}
