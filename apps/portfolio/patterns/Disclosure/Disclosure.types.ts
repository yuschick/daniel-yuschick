import type { ReactNode } from 'react';

export interface DisclosureProps {
  /** The panel, shown while the disclosure is open. */
  children: ReactNode;
  /**
   * What the panel belongs to, when the summary's text repeats on the page:
   * the summary is then named "{summary}: {context}" (work D6).
   */
  context?: string;
  /** Whether it starts open, such as an article's TL;DR (article, Changed). */
  defaultIsOpen?: boolean;
  /** The summary's visible label, the disclosure's one control. */
  summary: string;
}
