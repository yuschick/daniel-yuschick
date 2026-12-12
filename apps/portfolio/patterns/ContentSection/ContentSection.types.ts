import type { ReactNode } from 'react';

export interface ContentSectionProps {
  /** The content under the header. */
  children: ReactNode;
  /** The line under the title, SectionHeader's description. */
  description?: string;
  /** The `h2`'s id, which names the section's region (home-shell D16, extended). */
  id: string;
  /** The `h2`'s text. */
  title: string;
}
