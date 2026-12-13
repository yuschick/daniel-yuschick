import type { ContentsItem } from '@portfolio-content/articles';
import type { RefObject } from 'react';

export interface TableOfContentsProps {
  /** The section being read, if any. */
  currentId?: string;
  items: ContentsItem[];
}

export interface UseIndicatorOptions {
  currentId: string | undefined;
}

export interface UseIndicatorReturn {
  /** The list, which takes the indicator's place and size as custom properties. */
  listRef: RefObject<HTMLOListElement | null>;
}
