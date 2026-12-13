import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ScrollRegion } from './ScrollRegion';

/** jsdom has no ResizeObserver or layout, so the test reports a resize itself. */
let reportResize: () => void = () => undefined;

class ResizeObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();

  constructor(callback: () => void) {
    reportResize = callback;
  }
}

function resize(widths: { client: number; scroll: number }) {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(
    widths.client,
  );
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(
    widths.scroll,
  );
  act(() => {
    reportResize();
  });
}

describe('ScrollRegion', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is a named focus stop only while its content overflows (article D17)', () => {
    render(
      <ScrollRegion label="CSS code 1">
        <p>Long</p>
      </ScrollRegion>,
    );

    expect(screen.queryByRole('region')).toBeNull();

    resize({ client: 100, scroll: 200 });
    expect(screen.getByRole('region', { name: 'CSS code 1' }).tabIndex).toBe(0);

    resize({ client: 200, scroll: 200 });
    expect(screen.queryByRole('region')).toBeNull();
  });
});
