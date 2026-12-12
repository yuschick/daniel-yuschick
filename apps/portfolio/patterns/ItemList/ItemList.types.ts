import type { ReactNode } from 'react';

export interface ItemListProps {
  /**
   * How the items fill their row: `stretch` to its height, so a row of cards
   * matches, or `start` at their own heights, for items that open on their own.
   * @default 'stretch'
   */
  align?: 'start' | 'stretch';
  /** The `<li>` elements, one per item, each with a stable `key`. */
  children: ReactNode;
  /** The smallest readable width of one item: `narrow` 16rem, `medium` 18rem, `wide` 24rem. */
  minItemSize: 'medium' | 'narrow' | 'wide';
}
