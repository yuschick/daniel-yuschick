import type { ReactNode } from 'react';

export interface PageAsideProps {
  /**
   * The content under the header, such as About's Materials or Speaking's
   * topics. It brings no header or region of its own (speaking D19).
   */
  children: ReactNode;
  /**
   * The line under the title, SectionHeader's description. Left out, the
   * header has none, as SectionHeader's own optional description.
   */
  description?: string;
  /** The `h2`'s id, which names the region (home-shell D16, extended). */
  id: string;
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
  /** The `h2`'s text. */
  title: string;
}
