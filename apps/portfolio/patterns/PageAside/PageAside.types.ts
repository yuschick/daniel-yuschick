import type { ReactNode } from 'react';

export interface PageAsideProps {
  /** The aside's content, such as About's Materials or Speaking's topics. */
  children: ReactNode;
  /**
   * Whether it stays in view below the sticky header while the main column
   * scrolls, in the row only (about D10). Only for an aside short enough to
   * fit below the header (speaking D10).
   */
  isSticky?: boolean;
  /**
   * Its width in the row, and the container width it stacks below: `s` is
   * 20rem, stacking below 61rem; `m` is 25rem, stacking below 65.5rem
   * (speaking D19).
   */
  size: 's' | 'm';
}
