/** ARIA's own `aria-live` values (D7). */
export type AnnouncerPoliteness = 'assertive' | 'polite';

export interface AnnounceOptions {
  /**
   * Milliseconds from when the message is written until the region empties.
   * Defaults to `5000`. `0` keeps the message until the next one replaces it.
   */
  clearAfterMs?: number;
  /** What assistive technology reads, as plain text. */
  message: string;
  /** Which region to write to. Defaults to `'polite'`. */
  politeness?: AnnouncerPoliteness;
}

export interface UseAnnouncerReturn {
  /** Writes a message to a live region. It's the same function on every render. */
  announce: (options: AnnounceOptions) => void;
}

/**
 * Announcer takes `children` only. It renders two regions and no root element,
 * so there's nothing for a `ref` or native attributes to land on (D2).
 */
export interface AnnouncerProps {
  /** The app, or a modal's content. The regions render before it (D4). */
  children: React.ReactNode;
}
