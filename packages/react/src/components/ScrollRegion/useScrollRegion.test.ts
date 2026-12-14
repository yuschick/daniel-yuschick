import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UseScrollRegionOptions } from './ScrollRegion.types';
import { useScrollRegion } from './useScrollRegion';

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

function resize({ client, scroll }: { client: number; scroll: number }) {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(client);
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(scroll);
  act(() => {
    reportResize();
  });
}

/** Gives the hook's refs real elements, as ScrollRegion does. */
function Harness(options: UseScrollRegionOptions) {
  const { contentProps, regionProps } = useScrollRegion(options);
  return createElement(
    'div',
    { ...regionProps, 'data-testid': 'region' },
    createElement('div', { ...contentProps, 'data-testid': 'content' }),
  );
}

function renderRegion(options: Partial<UseScrollRegionOptions> = {}) {
  const view = render(
    createElement(Harness, {
      ariaLabel: 'Browser support',
      htmlAttributes: {},
      ...options,
    }),
  );
  return {
    ...view,
    content: screen.getByTestId('content'),
    region: screen.getByTestId('region'),
  };
}

function expectPlain(element: HTMLElement) {
  expect(element.hasAttribute('role')).toBe(false);
  expect(element.hasAttribute('aria-label')).toBe(false);
  expect(element.hasAttribute('tabindex')).toBe(false);
}

describe('useScrollRegion', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    disconnect.mockClear();
    observe.mockClear();
  });

  it('starts plain, and waits for the observer to measure (D10)', () => {
    const { region } = renderRegion();

    expect(observe).toHaveBeenCalled();
    expectPlain(region);
  });

  it('is a named tab stop only while the content overflows', () => {
    const { region } = renderRegion();

    resize({ client: 100, scroll: 101 });
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Browser support');
    expect(region.getAttribute('tabindex')).toBe('0');

    resize({ client: 101, scroll: 101 });
    expectPlain(region);
  });

  it('observes the region and its content (D3)', () => {
    const { content, region } = renderRegion();

    expect(observe.mock.calls.map(([element]: unknown[]) => element)).toEqual([
      region,
      content,
    ]);
  });

  it('keeps the same observer as its state changes', () => {
    renderRegion();
    resize({ client: 100, scroll: 200 });
    resize({ client: 200, scroll: 200 });

    expect(observe).toHaveBeenCalledTimes(2);
    expect(disconnect).not.toHaveBeenCalled();
  });

  it('disconnects on unmount', () => {
    const { unmount } = renderRegion();

    expect(disconnect).not.toHaveBeenCalled();
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('gives the external ref the region, and keeps its attributes in both states', () => {
    const externalRef = vi.fn();
    const { region } = renderRegion({
      externalRef,
      htmlAttributes: { id: 'support' },
    });

    expect(externalRef).toHaveBeenCalledWith(region);
    expect(region.id).toBe('support');

    resize({ client: 100, scroll: 200 });
    expect(region.id).toBe('support');
  });
});
