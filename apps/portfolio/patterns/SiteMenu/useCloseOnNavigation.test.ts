import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UsePopoverReturn } from '@dy/react';

import { useCloseOnNavigation } from './useCloseOnNavigation';

const createStore = (): UsePopoverReturn => ({
  close: vi.fn(),
  isOpen: true,
  open: vi.fn(),
  setIsOpen: vi.fn(),
  toggle: vi.fn(),
});

describe('useCloseOnNavigation', () => {
  it('closes the menu when the path changes', () => {
    const store = createStore();
    const { rerender } = renderHook(
      ({ pathname }) => {
        useCloseOnNavigation({ pathname, store });
      },
      { initialProps: { pathname: '/' } },
    );

    rerender({ pathname: '/about' });
    expect(store.close).toHaveBeenCalledTimes(1);
  });

  it('leaves the menu alone on the first render and while the path is the same', () => {
    const store = createStore();
    const { rerender } = renderHook(
      ({ pathname }) => {
        useCloseOnNavigation({ pathname, store });
      },
      { initialProps: { pathname: '/' } },
    );

    rerender({ pathname: '/' });
    expect(store.close).not.toHaveBeenCalled();
  });
});
