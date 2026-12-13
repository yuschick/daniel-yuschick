import type { ReactNode } from 'react';

export interface PageMainProps {
  /**
   * Decoration in the brand mark's place, such as the 404's painting
   * (not-found D3). It's hidden from assistive technology and places itself
   * in the band.
   *
   * @default The BrandMark
   */
  backdrop?: ReactNode;
  /** The page's bands, in page order. */
  children: ReactNode;
}
