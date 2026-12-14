'use client';

import styles from './Announcer.module.css';
import type { AnnouncerProps } from './Announcer.types';
import { AnnouncerContext } from './AnnouncerContext';
import { useAnnouncerRegions } from './useAnnouncerRegions';

export const Announcer = function Announcer({ children }: AnnouncerProps) {
  const { announcer, assertiveRef, politeRef } = useAnnouncerRegions();

  // The regions are always rendered, and always empty: `announce` writes to
  // them through their refs, so assistive technology is watching them before
  // the first message (A11Y-12).
  return (
    <AnnouncerContext value={announcer}>
      <div
        ref={politeRef}
        aria-atomic="true"
        aria-live="polite"
        className={styles.region}
      />
      <div
        ref={assertiveRef}
        aria-atomic="true"
        aria-live="assertive"
        className={styles.region}
      />
      {children}
    </AnnouncerContext>
  );
};
