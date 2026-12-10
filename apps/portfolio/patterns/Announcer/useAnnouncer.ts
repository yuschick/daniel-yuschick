'use client';

import { use } from 'react';

import type { UseAnnouncerReturn } from './Announcer.types';
import { AnnouncerContext } from './AnnouncerContext';

/**
 * The site's announcer: `announce` writes a message to one of the two live
 * regions Announcer renders (media-kit D9). It throws outside Announcer, since
 * a silent no-op would hide a missing announcement.
 *
 * @returns `{ announce }`, stable across renders.
 */
export function useAnnouncer(): UseAnnouncerReturn {
  const announcer = use(AnnouncerContext);

  if (announcer === null) {
    throw new Error('useAnnouncer must be used inside Announcer.');
  }

  return announcer;
}
