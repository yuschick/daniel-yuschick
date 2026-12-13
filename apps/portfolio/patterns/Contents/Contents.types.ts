import type { ContentsItem } from '@portfolio-content/articles';

export interface ContentsProps {
  items: ContentsItem[];
}

export interface UseCurrentSectionOptions {
  items: ContentsItem[];
}

export interface UseCurrentSectionReturn {
  /** The section being read, or none before the first. */
  currentItem?: ContentsItem;
}
