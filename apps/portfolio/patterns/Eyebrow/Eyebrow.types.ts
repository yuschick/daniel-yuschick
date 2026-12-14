import type { ReactNode } from 'react';

export interface EyebrowProps {
  /** A few words in sentence case: CSS uppercases them (A11Y-15). */
  children: ReactNode;
  /**
   * `brand` above a title, `subtle` for a label that shouldn't compete with one.
   *
   * @default 'brand'
   */
  intent?: 'brand' | 'subtle';
}
