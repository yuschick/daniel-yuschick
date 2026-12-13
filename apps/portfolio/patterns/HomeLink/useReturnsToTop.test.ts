import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useReturnsToTop } from './useReturnsToTop';

const VIEWPORT = 800;

/** Moves the page to an offset and reports it, as a scroll would. */
function scrollPageTo(offset: number) {
  vi.stubGlobal('scrollY', offset);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

describe('useReturnsToTop', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', VIEWPORT);
    vi.stubGlobal('scrollY', 0);
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('counts each return from a full viewport down', () => {
    const { result } = renderHook(() => useReturnsToTop());

    expect(result.current).toBe(0);

    scrollPageTo(VIEWPORT);
    scrollPageTo(300);
    expect(result.current).toBe(0);

    scrollPageTo(0);
    expect(result.current).toBe(1);

    scrollPageTo(2000);
    scrollPageTo(0);
    expect(result.current).toBe(2);
  });

  it('ignores a scroll that stays near the top', () => {
    const { result } = renderHook(() => useReturnsToTop());

    scrollPageTo(VIEWPORT - 1);
    scrollPageTo(0);

    expect(result.current).toBe(0);
  });

  it('counts a bounce past the top once', () => {
    const { result } = renderHook(() => useReturnsToTop());

    scrollPageTo(2000);
    scrollPageTo(-40);
    scrollPageTo(-10);
    scrollPageTo(0);

    expect(result.current).toBe(1);
  });

  it('ignores another page opening at the top', () => {
    const { result } = renderHook(() => useReturnsToTop());

    scrollPageTo(2000);
    window.history.replaceState(null, '', '/about');
    scrollPageTo(0);
    expect(result.current).toBe(0);

    // The old page's scroll is forgotten, so going back to it starts over.
    window.history.replaceState(null, '', '/');
    scrollPageTo(10);
    scrollPageTo(0);
    expect(result.current).toBe(0);
  });

  it('stops listening when it unmounts', () => {
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useReturnsToTop());

    unmount();

    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
});
