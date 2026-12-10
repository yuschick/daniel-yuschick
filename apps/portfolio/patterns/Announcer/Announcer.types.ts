import type { ReactNode } from 'react';

export interface AnnouncerProps {
  /** The site's content, which the regions precede (media-kit D9). */
  children: ReactNode;
}

/** ARIA's own `aria-live` values (media-kit D9). */
export type Politeness = 'assertive' | 'polite';

export interface AnnounceOptions {
  /**
   * Milliseconds until the region empties again. `0` keeps the message.
   * Defaults to 5000.
   */
  clearAfterMs?: number;
  /** What assistive technology reads. */
  message: string;
  /** Which region to write to. Defaults to `'polite'`. */
  politeness?: Politeness;
}

export interface UseAnnouncerReturn {
  /** Writes a message to one of the site's two live regions. */
  announce: (options: AnnounceOptions) => void;
}
