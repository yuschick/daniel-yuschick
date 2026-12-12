import type { ReactNode } from 'react';

export interface PageWithAsideProps {
  /** A `PageAside size="s"`, whose stacking width this layout shares. */
  aside: ReactNode;
  /** The main column's blocks, in page order. */
  children: ReactNode;
}
