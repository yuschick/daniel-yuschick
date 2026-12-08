import type { ReactNode } from 'react';

export interface ItemListProps {
  /** The `<li>` elements, one per item, each with a stable `key`. */
  children: ReactNode;
  /** The smallest readable width of one item: `narrow` 16rem, `medium` 18rem, `wide` 24rem. */
  minItemSize: 'medium' | 'narrow' | 'wide';
  /** The gap between items. */
  space?: '2xl' | 'l';
}
