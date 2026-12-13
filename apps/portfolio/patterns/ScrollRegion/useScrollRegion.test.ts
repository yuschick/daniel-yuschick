import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useScrollRegion } from './useScrollRegion';

let reportResize: () => void = () => undefined;

describe('useScrollRegion', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        disconnect = vi.fn();
        observe = vi.fn();

        constructor(callback: () => void) {
          reportResize = callback;
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds the region props only while the content overflows (article D17)', () => {
    const element = document.createElement('div');
    const { result } = renderHook(() => useScrollRegion({ label: 'Code' }));

    act(() => {
      result.current.regionProps.ref(element);
    });
    expect(result.current.regionProps.role).toBeUndefined();

    Object.defineProperty(element, 'scrollWidth', { value: 200 });
    act(() => {
      reportResize();
    });
    expect(result.current.regionProps).toMatchObject({
      'aria-label': 'Code',
      role: 'region',
      tabIndex: 0,
    });
  });
});
