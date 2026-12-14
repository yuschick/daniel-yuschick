import { describe, expect, it } from 'vitest';

import { getPageRange, getSlotCount } from './getPageRange';
import type { GetPageRangeOptions, PageRangeItem } from './getPageRange';

/** Writes a range the way the spec's table does, such as `1 [2–4] 5 6 7 8`. */
function describeRange(range: PageRangeItem[]): string {
  return range
    .map((item) =>
      typeof item === 'number'
        ? String(item)
        : `[${String(item.from)}–${String(item.to)}]`,
    )
    .join(' ');
}

/** Every page a range stands for, shown or skipped. */
function readCoveredPages(range: PageRangeItem[]): number[] {
  return range.flatMap((item) =>
    typeof item === 'number'
      ? [item]
      : Array.from(
          { length: item.to - item.from + 1 },
          (_page, index) => item.from + index,
        ),
  );
}

/** Every valid input with 2 to 60 pages and 5 to 15 slots. */
const INPUTS: GetPageRangeOptions[] = [];
for (let pageCount = 2; pageCount <= 60; pageCount += 1) {
  for (let slotCount = 5; slotCount <= 15; slotCount += 1) {
    for (let currentPage = 1; currentPage <= pageCount; currentPage += 1) {
      INPUTS.push({ currentPage, pageCount, slotCount });
    }
  }
}

/** The inputs whose range breaks a rule, so a failure names each of them. */
function findFailures(
  isValid: (
    options: GetPageRangeOptions & { range: PageRangeItem[] },
  ) => boolean,
) {
  return INPUTS.filter(
    (input) => !isValid({ ...input, range: getPageRange(input) }),
  );
}

describe('getPageRange', () => {
  it.each([
    [1, 2, 7, '1 2'],
    [7, 7, 7, '1 2 3 4 5 6 7'],
    [4, 8, 7, '1 2 3 4 5 [6–7] 8'],
    [5, 8, 7, '1 [2–3] 4 5 6 7 8'],
    [1, 12, 7, '1 2 3 4 5 [6–11] 12'],
    [2, 12, 7, '1 2 3 4 5 [6–11] 12'],
    [4, 12, 7, '1 2 3 4 5 [6–11] 12'],
    [5, 12, 7, '1 [2–3] 4 5 6 [7–11] 12'],
    [6, 12, 7, '1 [2–4] 5 6 7 [8–11] 12'],
    [8, 12, 7, '1 [2–6] 7 8 9 [10–11] 12'],
    [9, 12, 7, '1 [2–7] 8 9 10 11 12'],
    [11, 12, 7, '1 [2–7] 8 9 10 11 12'],
    [12, 12, 7, '1 [2–7] 8 9 10 11 12'],
    [3, 12, 5, '1 2 3 [4–11] 12'],
    [4, 12, 5, '1 [2–3] 4 [5–11] 12'],
    [10, 12, 5, '1 [2–9] 10 11 12'],
    [3, 6, 5, '1 2 3 [4–5] 6'],
    [5, 12, 6, '1 [2–4] 5 6 [7–11] 12'],
    [6, 20, 8, '1 [2–4] 5 6 7 8 [9–19] 20'],
    [50, 100, 9, '1 [2–47] 48 49 50 51 52 [53–99] 100'],
  ])(
    'shows page %i of %i in %i slots as %s',
    (currentPage, pageCount, slotCount, shown) => {
      const range = getPageRange({ currentPage, pageCount, slotCount });

      expect(describeRange(range)).toBe(shown);
    },
  );

  describe('for every page of 2 to 60 pages, in 5 to 15 slots', () => {
    it('fills the same number of slots on every page', () => {
      expect(
        findFailures(
          ({ pageCount, range, slotCount }) =>
            range.length === Math.min(pageCount, slotCount),
        ),
      ).toEqual([]);
    });

    it('shows the first, last and current pages', () => {
      expect(
        findFailures(({ currentPage, pageCount, range }) =>
          [1, currentPage, pageCount].every((page) => range.includes(page)),
        ),
      ).toEqual([]);
    });

    it('covers every page once, in order', () => {
      expect(
        findFailures(({ pageCount, range }) => {
          const pages = readCoveredPages(range);
          return (
            pages.length === pageCount &&
            pages.every((page, index) => page === index + 1)
          );
        }),
      ).toEqual([]);
    });

    it('never skips a single page', () => {
      expect(
        findFailures(({ range }) =>
          range.every(
            (item) => typeof item === 'number' || item.to - item.from >= 1,
          ),
        ),
      ).toEqual([]);
    });

    it('centers the window between two ellipses, with an extra page after', () => {
      expect(
        findFailures(({ currentPage, range, slotCount }) => {
          const ellipses = range.filter((item) => typeof item !== 'number');
          if (ellipses.length < 2) {
            return true;
          }
          const pagesInWindow = range.slice(2, -2);
          const before = pagesInWindow.indexOf(currentPage);
          const after = pagesInWindow.length - 1 - before;
          return after - before === (slotCount % 2 === 0 ? 1 : 0);
        }),
      ).toEqual([]);
    });
  });
});

describe('getSlotCount', () => {
  const sizes = { gap: 8, itemInlineSize: 41, sideInlineSize: 108 };

  it('fits 8 slots in a 640px row', () => {
    expect(getSlotCount({ ...sizes, rowInlineSize: 640 })).toBe(8);
  });

  it('needs no gap after the last slot', () => {
    // 8 slots: 2 × (108 + 8) at the sides, 8 × 41 and 7 × 8 between them.
    expect(getSlotCount({ ...sizes, rowInlineSize: 616 })).toBe(8);
    expect(getSlotCount({ ...sizes, rowInlineSize: 615 })).toBe(7);
  });

  it.each([480, 320, 0])('never goes below 5 slots, in a %ipx row', (size) => {
    expect(getSlotCount({ ...sizes, rowInlineSize: size })).toBe(5);
  });
});
