/** A page's number, or the first and last page an ellipsis skips. */
export type PageRangeItem = number | { from: number; to: number };

export interface GetPageRangeOptions {
  /** A whole number from 1 to `pageCount`. */
  currentPage: number;
  /** 2 or more. */
  pageCount: number;
  /** 5 or more. */
  slotCount: number;
}

export interface GetSlotCountOptions {
  /** The gap between everything in the row, in pixels. */
  gap: number;
  /** The width of the last page's item, which has the most digits. */
  itemInlineSize: number;
  rowInlineSize: number;
  /** The width of the wider of the previous and next links. */
  sideInlineSize: number;
}

/** The first and last page, the current page, and an ellipsis on each side. */
const MIN_SLOT_COUNT = 5;

function getPages({ from, to }: { from: number; to: number }): number[] {
  return Array.from({ length: to - from + 1 }, (_page, index) => from + index);
}

/**
 * Chooses the pages to show, and what each ellipsis skips (D6). The first, last
 * and current pages always show, an ellipsis never skips a single page, and the
 * number of items is the same on every page.
 *
 * @param options - The current page, the number of pages and the slots to fill.
 * @returns The list's items, in order.
 */
export function getPageRange({
  currentPage,
  pageCount,
  slotCount,
}: GetPageRangeOptions): PageRangeItem[] {
  if (pageCount <= slotCount) {
    return getPages({ from: 1, to: pageCount });
  }

  // Two slots are the first and last page, and two can be ellipses.
  const windowSize = slotCount - 4;
  // An even window can't be centered, so its extra page goes after the current one.
  const windowStart = currentPage - Math.floor((windowSize - 1) / 2);
  const windowEnd = windowStart + windowSize - 1;

  // Near an end, an ellipsis there would skip one page or none.
  if (windowStart < 4) {
    const lastShownPage = slotCount - 2;
    return [
      ...getPages({ from: 1, to: lastShownPage }),
      { from: lastShownPage + 1, to: pageCount - 1 },
      pageCount,
    ];
  }
  if (windowEnd > pageCount - 3) {
    const firstShownPage = pageCount - slotCount + 3;
    return [
      1,
      { from: 2, to: firstShownPage - 1 },
      ...getPages({ from: firstShownPage, to: pageCount }),
    ];
  }

  return [
    1,
    { from: 2, to: windowStart - 1 },
    ...getPages({ from: windowStart, to: windowEnd }),
    { from: windowEnd + 1, to: pageCount - 1 },
    pageCount,
  ];
}

/**
 * Works out how many pages and ellipses fit between the previous and next
 * links, which get equal space at each side (D7).
 *
 * @param options - The measured widths and the row's gap, in pixels.
 * @returns The number of slots, never fewer than 5.
 */
export function getSlotCount({
  gap,
  itemInlineSize,
  rowInlineSize,
  sideInlineSize,
}: GetSlotCountOptions): number {
  // The last slot has no gap after it, so one is added back.
  const listInlineSize = rowInlineSize - 2 * (sideInlineSize + gap) + gap;
  return Math.max(
    MIN_SLOT_COUNT,
    Math.floor(listInlineSize / (itemInlineSize + gap)),
  );
}
