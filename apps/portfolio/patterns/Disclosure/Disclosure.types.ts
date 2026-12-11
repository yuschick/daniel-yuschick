import type { ReactNode } from 'react';

export interface DisclosureProps {
  /** The panel, shown while the disclosure is open. */
  children: ReactNode;
  /**
   * What the panel belongs to, when the summary's text repeats on the page:
   * the summary is then named "{summary}: {context}" (work D6).
   */
  context?: string;
  /** The summary's visible label, the disclosure's one control. */
  summary: string;
}
