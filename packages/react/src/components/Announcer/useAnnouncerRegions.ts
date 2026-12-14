'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';

import type {
  AnnounceOptions,
  AnnouncerPoliteness,
  UseAnnouncerReturn,
} from './Announcer.types';

/** One region's pending frame and clear timer. */
interface RegionSchedule {
  clearTimer?: ReturnType<typeof setTimeout>;
  frame?: number;
}

export interface UseAnnouncerRegionsReturn {
  /** What Announcer provides to `useAnnouncer`, the same object on every render. */
  announcer: UseAnnouncerReturn;
  /** The assertive region. */
  assertiveRef: React.RefObject<HTMLDivElement | null>;
  /** The polite region. */
  politeRef: React.RefObject<HTMLDivElement | null>;
}

/** Drops whatever the region was about to write or clear. */
function cancelSchedule({ clearTimer, frame }: RegionSchedule) {
  clearTimeout(clearTimer);
  if (frame !== undefined) {
    cancelAnimationFrame(frame);
  }
}

/**
 * Announcer's logic (RX-09): the two regions' refs, their timers, and the
 * `announce` that writes to them. It sets no state, so an announcement never
 * re-renders the app (D6).
 *
 * @returns The regions' refs and the Context value.
 */
export function useAnnouncerRegions(): UseAnnouncerRegionsReturn {
  const politeRef = useRef<HTMLDivElement>(null);
  const assertiveRef = useRef<HTMLDivElement>(null);
  const schedulesRef = useRef<Record<AnnouncerPoliteness, RegionSchedule>>({
    assertive: {},
    polite: {},
  });

  const announce = useCallback(
    ({
      clearAfterMs = 5000,
      message,
      politeness = 'polite',
    }: AnnounceOptions) => {
      const region = { assertive: assertiveRef, polite: politeRef }[politeness]
        .current;
      // Announcer has unmounted.
      if (!region) {
        return;
      }

      const schedule = schedulesRef.current[politeness];
      cancelSchedule(schedule);

      // Emptied now and written in the next frame, so the same message twice
      // in a row is a change both times, and is read twice (D8).
      region.textContent = '';
      schedule.frame = requestAnimationFrame(() => {
        region.textContent = message;
        if (clearAfterMs > 0) {
          schedule.clearTimer = setTimeout(() => {
            region.textContent = '';
          }, clearAfterMs);
        }
      });
    },
    [],
  );

  useEffect(() => {
    const { assertive, polite } = schedulesRef.current;
    return () => {
      cancelSchedule(assertive);
      cancelSchedule(polite);
    };
  }, []);

  const announcer = useMemo(() => ({ announce }), [announce]);

  return { announcer, assertiveRef, politeRef };
}
