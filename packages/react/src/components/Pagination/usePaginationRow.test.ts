import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UsePaginationRowOptions } from './Pagination.types';
import { usePaginationRow } from './usePaginationRow';

const disconnect = vi.fn();
const observe = vi.fn();

/** The test DOM has no ResizeObserver and no layout, so each test reports a resize itself. */
let reportResize: () => void = () => undefined;

class ResizeObserverStub {
  disconnect = disconnect;
  observe = observe;
  unobserve = vi.fn();

  constructor(callback: () => void) {
    reportResize = callback;
  }
}

/** The width each element reports, by its `data-testid`. */
const widths: Record<string, number> = {};

function resize(nextWidths: Record<string, number>) {
  Object.assign(widths, nextWidths);
  act(() => {
    reportResize();
  });
}

/** Gives the hook's refs real elements, as PaginationRow does, and writes out the range. */
function Harness({ currentPage, pageCount }: UsePaginationRowOptions) {
  const row = usePaginationRow({ currentPage, pageCount });

  return createElement(
    'div',
    { 'data-testid': 'row', ref: row.rowRef, style: { columnGap: '8px' } },
    createElement(
      'div',
      { ref: row.previousSlotRef },
      currentPage > 1
        ? createElement('a', { 'data-testid': 'previous', href: '#previous' })
        : null,
    ),
    createElement('output', null, JSON.stringify(row.pageRange)),
    createElement(
      'ol',
      null,
      createElement('li', { 'data-testid': 'last', ref: row.lastItemRef }),
    ),
    createElement(
      'div',
      { ref: row.nextSlotRef },
      currentPage < pageCount
        ? createElement('a', { 'data-testid': 'next', href: '#next' })
        : null,
    ),
  );
}

function renderRow({
  currentPage = 6,
  pageCount = 12,
}: Partial<UsePaginationRowOptions> = {}) {
  const view = render(createElement(Harness, { currentPage, pageCount }));
  return {
    ...view,
    update: (options: UsePaginationRowOptions) => {
      view.rerender(createElement(Harness, options));
    },
  };
}

function readPageRange(): unknown {
  return JSON.parse(screen.getByRole('status').textContent);
}

/** The elements observed since the last clear, by their `data-testid`. */
function readObserved() {
  return observe.mock.calls.map(([element]: unknown[]) =>
    element instanceof HTMLElement ? element.dataset.testid : undefined,
  );
}

describe('usePaginationRow', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function getBoundingClientRect(this: Element) {
        const name = this instanceof HTMLElement ? this.dataset.testid : '';
        return new DOMRect(0, 0, widths[name ?? ''] ?? 0, 0);
      },
    );
    // jsdom has no DOMRect, and the hook reads only the width.
    vi.stubGlobal(
      'DOMRect',
      class {
        width: number;

        constructor(_x: number, _y: number, width: number) {
          this.width = width;
        }
      },
    );
    Object.assign(widths, { last: 41, next: 84, previous: 108, row: 640 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    disconnect.mockClear();
    observe.mockClear();
  });

  it('starts with 7 slots, and waits for the observer to measure (D8)', () => {
    renderRow();

    expect(observe).toHaveBeenCalled();
    expect(readPageRange()).toEqual([
      1,
      { from: 2, to: 4 },
      5,
      6,
      7,
      { from: 8, to: 11 },
      12,
    ]);
  });

  it('shows the slots that fit, with the wider side link reserved on both sides', () => {
    renderRow();

    resize({});
    expect(readPageRange()).toHaveLength(8);

    // The next link is the wider one now, so each side reserves more.
    resize({ next: 140 });
    expect(readPageRange()).toHaveLength(7);

    resize({ row: 480 });
    expect(readPageRange()).toHaveLength(5);

    resize({ row: 1280 });
    expect(readPageRange()).toHaveLength(12);
  });

  it('keeps the last number while the list is hidden', () => {
    renderRow();
    resize({});
    expect(readPageRange()).toHaveLength(8);

    resize({ last: 0, row: 320 });
    expect(readPageRange()).toHaveLength(8);
  });

  it('observes the row, the last page and both side links (D7)', () => {
    renderRow();

    expect(readObserved()).toEqual(['row', 'last', 'previous', 'next']);
  });

  it('observes and measures only the side link that’s rendered', () => {
    renderRow({ currentPage: 1 });
    expect(readObserved()).toEqual(['row', 'last', 'next']);

    // (640 - 2 × (84 + 8) + 8) / 49 is 9.4.
    resize({});
    expect(readPageRange()).toHaveLength(9);
  });

  it('observes again when the current page or the page count changes', () => {
    const { update } = renderRow({ currentPage: 11 });
    observe.mockClear();

    update({ currentPage: 12, pageCount: 12 });
    expect(disconnect).toHaveBeenCalledOnce();
    expect(readObserved()).toEqual(['row', 'last', 'previous']);
    observe.mockClear();

    update({ currentPage: 12, pageCount: 13 });
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(readObserved()).toEqual(['row', 'last', 'previous', 'next']);
  });

  it('keeps the same observer as the number of slots changes', () => {
    renderRow();
    resize({});
    resize({ row: 480 });

    expect(observe).toHaveBeenCalledTimes(4);
    expect(disconnect).not.toHaveBeenCalled();
  });

  it('disconnects on unmount', () => {
    const { unmount } = renderRow();

    expect(disconnect).not.toHaveBeenCalled();
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
