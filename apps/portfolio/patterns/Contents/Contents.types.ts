import type { ContentsItem } from '@portfolio-content/articles';
import type { RefObject } from 'react';

export interface ContentsProps {
  items: ContentsItem[];
}

export interface ContentsBarProps {
  items: ContentsItem[];
  /** The list's name, before the current section's, such as "On this page". */
  label: string;
}

export interface UseCurrentSectionOptions {
  items: ContentsItem[];
}

export interface UseCurrentSectionReturn {
  /** The section being read, or none before the first. */
  currentItem?: ContentsItem;
}

export interface UseIsReadingReturn {
  barRef: RefObject<HTMLDivElement | null>;
  /** Whether the bar's parent, the article, is what's under the header. */
  isReading: boolean;
}
