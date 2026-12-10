'use client';

import styles from './Announcer.module.css';
import type { AnnouncerProps } from './Announcer.types';
import { AnnouncerContext } from './AnnouncerContext';
import { useAnnouncerRegions } from './useAnnouncerRegions';

/**
 * The site's two live regions, one polite and one assertive, rendered empty
 * before the content, so they're in the server HTML and watched before
 * anything is announced (media-kit D9). Its children stay Server Components.
 * Client code writes to the regions with `useAnnouncer`.
 */
export const Announcer = function Announcer({ children }: AnnouncerProps) {
  const { announcer, assertiveRef, politeRef } = useAnnouncerRegions();

  return (
    <AnnouncerContext value={announcer}>
      <div
        aria-atomic="true"
        aria-live="polite"
        className={styles.region}
        ref={politeRef}
      />
      <div
        aria-atomic="true"
        aria-live="assertive"
        className={styles.region}
        ref={assertiveRef}
      />
      {children}
    </AnnouncerContext>
  );
};
