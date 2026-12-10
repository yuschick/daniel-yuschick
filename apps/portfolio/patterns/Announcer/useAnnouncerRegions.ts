'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';

import type {
  AnnounceOptions,
  Politeness,
  UseAnnouncerReturn,
} from './Announcer.types';

/** How long a message stays by default, in milliseconds (media-kit D9). */
const CLEAR_AFTER = 5000;

/** The pending frame and clear timer of one region. */
interface RegionTimers {
  clear?: ReturnType<typeof setTimeout>;
  frame?: number;
}

export interface UseAnnouncerRegionsReturn {
  /** What Announcer provides to `useAnnouncer`. */
  announcer: UseAnnouncerReturn;
  /** The assertive region's node. */
  assertiveRef: RefObject<HTMLDivElement | null>;
  /** The polite region's node. */
  politeRef: RefObject<HTMLDivElement | null>;
}

/**
 * Announcer's logic (RX-09): holds the two regions' nodes and their timers,
 * and builds a stable `announce`. A message empties its region, then sets the
 * text in the next frame, so the same message twice is announced twice, and
 * restarts the region's clear timer (media-kit D9).
 *
 * @returns The regions' refs and the announcer.
 */
export function useAnnouncerRegions(): UseAnnouncerRegionsReturn {
  const politeRef = useRef<HTMLDivElement>(null);
  const assertiveRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<Record<Politeness, RegionTimers>>({
    assertive: {},
    polite: {},
  });

  const announce = useCallback(
    ({
      clearAfterMs = CLEAR_AFTER,
      message,
      politeness = 'polite',
    }: AnnounceOptions) => {
      const region = (politeness === 'polite' ? politeRef : assertiveRef)
        .current;
      const regionTimers = timersRef.current[politeness];

      if (region === null) {
        return;
      }

      clearTimeout(regionTimers.clear);
      if (regionTimers.frame !== undefined) {
        cancelAnimationFrame(regionTimers.frame);
      }

      region.textContent = '';
      regionTimers.frame = requestAnimationFrame(() => {
        region.textContent = message;

        if (clearAfterMs > 0) {
          regionTimers.clear = setTimeout(() => {
            region.textContent = '';
          }, clearAfterMs);
        }
      });
    },
    [],
  );

  useEffect(() => {
    const { assertive, polite } = timersRef.current;

    return () => {
      for (const regionTimers of [assertive, polite]) {
        clearTimeout(regionTimers.clear);
        if (regionTimers.frame !== undefined) {
          cancelAnimationFrame(regionTimers.frame);
        }
      }
    };
  }, []);

  const announcer = useMemo(() => ({ announce }), [announce]);

  return { announcer, assertiveRef, politeRef };
}
