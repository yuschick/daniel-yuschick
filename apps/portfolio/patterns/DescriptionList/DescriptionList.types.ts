import type { ReactNode } from 'react';

/** One row: a term, styled as a small title, over its description. */
export interface DescriptionListItem {
  /** The `dd`'s content: text, a link, or a list. */
  description: ReactNode;
  /** The `dt`, in sentence case: CSS uppercases it (A11Y-15). Unique, so it keys its row. */
  term: string;
}

export interface DescriptionListProps {
  /** The rows, in order. */
  items: DescriptionListItem[];
}
