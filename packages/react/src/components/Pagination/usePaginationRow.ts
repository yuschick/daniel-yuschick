'use client';

import { useEffect, useRef, useState } from 'react';

import { getPageRange, getSlotCount } from './getPageRange';
import type {
  UsePaginationRowOptions,
  UsePaginationRowReturn,
} from './Pagination.types';

/** What the server and the first client render show, so they match (RX-14, D8). */
const INITIAL_SLOT_COUNT = 7;

function measureInlineSize(element: Element): number {
  return element.getBoundingClientRect().width;
}

/**
 * Measures how many pages fit the row, and chooses which ones to show. CSS
 * can't leave pages out or say which ones it skipped, so this takes JavaScript
 * (A11Y-02, D7). Internal: not exported from `index.ts` (RX-09, D19).
 *
 * @param options - The current page and the number of pages, both resolved.
 * @returns The list's items, and the refs for the elements it measures.
 */
export function usePaginationRow({
  currentPage,
  pageCount,
}: UsePaginationRowOptions): UsePaginationRowReturn {
  const lastItemRef = useRef<HTMLLIElement>(null);
  const nextSlotRef = useRef<HTMLDivElement>(null);
  const previousSlotRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [slotCount, setSlotCount] = useState(INITIAL_SLOT_COUNT);

  useEffect(() => {
    const row = rowRef.current;
    const lastItem = lastItemRef.current;
    if (!row || !lastItem) {
      return;
    }
    // The links, not their slots, which grow to fill the row (D9).
    const sideLinks = [previousSlotRef, nextSlotRef].flatMap(
      (slotRef) => slotRef.current?.firstElementChild ?? [],
    );

    // The browser also calls this once as soon as it starts observing. None of
    // these widths depends on the number of slots, so it can't loop (D7).
    const observer = new ResizeObserver(() => {
      const itemInlineSize = measureInlineSize(lastItem);
      // The list is hidden, so there's nothing to fit (D13).
      if (itemInlineSize === 0) {
        return;
      }
      setSlotCount(
        getSlotCount({
          gap: Number.parseFloat(getComputedStyle(row).columnGap),
          itemInlineSize,
          rowInlineSize: measureInlineSize(row),
          sideInlineSize: Math.max(...sideLinks.map(measureInlineSize)),
        }),
      );
    });
    for (const element of [row, lastItem, ...sideLinks]) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
    };
    // Either number can change which elements the refs and the slots hold.
  }, [currentPage, pageCount]);

  return {
    lastItemRef,
    nextSlotRef,
    pageRange: getPageRange({ currentPage, pageCount, slotCount }),
    previousSlotRef,
    rowRef,
  };
}
