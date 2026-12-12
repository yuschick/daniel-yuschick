import type { SectionAction } from '@portfolio-patterns/SectionHeader';
import type { ReactNode } from 'react';

export interface SectionProps {
  /** The header's optional action, passed to SectionHeader. */
  action?: SectionAction;
  /** The band's fill: `brand` fills it edge to edge with the brand surface. */
  background?: 'brand' | 'default';
  /** The section's content, below its header. */
  children?: ReactNode;
  /** The header's description, passed to SectionHeader. */
  description?: string;
  /** A full-bleed rule along the band's block start. */
  hasDivider?: boolean;
  /** The `h2`'s id, which the section's `aria-labelledby` points at (D16). */
  id: string;
  /** Lets a fragment or a script focus the `h2`, for a link that lands on it (writing D7). */
  isFocusTarget?: boolean;
  /** The `h2`'s text, passed to SectionHeader. */
  title: string;
}
