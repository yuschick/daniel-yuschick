'use client';

import { use } from 'react';

import type { UseAnnouncerReturn } from './Announcer.types';
import { AnnouncerContext } from './AnnouncerContext';

/**
 * The nearest Announcer's `announce`, which writes a message to one of its two
 * live regions. Inside a modal, call it in a child of the modal's own
 * Announcer, because the root's regions are inert while the modal is open (D4).
 * It throws outside Announcer, since a silent no-op would hide a missing
 * announcement (D9).
 *
 * @returns `{ announce }`, the same object on every render.
 */
export function useAnnouncer(): UseAnnouncerReturn {
  const announcer = use(AnnouncerContext);
  if (announcer === null) {
    throw new Error('useAnnouncer must be used inside Announcer.');
  }
  return announcer;
}
