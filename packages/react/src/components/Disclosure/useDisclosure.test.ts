import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useDisclosure } from './useDisclosure';

describe('useDisclosure', () => {
  describe('uncontrolled', () => {
    it('starts closed by default, with its own state to open', () => {
      const { result } = renderHook(() => useDisclosure());

      expect(result.current.isOpen).toBe(false);

      act(() => {
        result.current.open();
      });
      expect(result.current.isOpen).toBe(true);
    });

    it('starts open with defaultIsOpen', () => {
      const { result } = renderHook(() =>
        useDisclosure({ defaultIsOpen: true }),
      );

      expect(result.current.isOpen).toBe(true);
    });

    it('opens, closes, toggles and sets its own state', () => {
      const { result } = renderHook(() => useDisclosure());

      act(() => {
        result.current.open();
      });
      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.close();
      });
      expect(result.current.isOpen).toBe(false);

      act(() => {
        result.current.toggle();
      });
      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.toggle();
      });
      expect(result.current.isOpen).toBe(false);

      act(() => {
        result.current.setIsOpen(true);
      });
      expect(result.current.isOpen).toBe(true);
    });

    it('calls onIsOpenChange with the next state on every change', () => {
      const onIsOpenChange = vi.fn();
      const { result } = renderHook(() => useDisclosure({ onIsOpenChange }));

      act(() => {
        result.current.open();
      });
      act(() => {
        result.current.toggle();
      });

      expect(onIsOpenChange).toHaveBeenNthCalledWith(1, true);
      expect(onIsOpenChange).toHaveBeenNthCalledWith(2, false);
      expect(onIsOpenChange).toHaveBeenCalledTimes(2);
    });

    it("doesn't call onIsOpenChange when the state doesn't change", () => {
      const onIsOpenChange = vi.fn();
      const { result } = renderHook(() => useDisclosure({ onIsOpenChange }));

      act(() => {
        result.current.open();
      });
      act(() => {
        result.current.open();
      });

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    });
  });

  describe('controlled', () => {
    it('follows isOpen alone', () => {
      const { rerender, result } = renderHook(
        ({ isOpen }) => useDisclosure({ isOpen }),
        { initialProps: { isOpen: true } },
      );

      expect(result.current.isOpen).toBe(true);

      act(() => {
        result.current.close();
      });
      expect(result.current.isOpen).toBe(true);

      rerender({ isOpen: false });
      expect(result.current.isOpen).toBe(false);
    });

    it('asks for each change through onIsOpenChange', () => {
      const onIsOpenChange = vi.fn();
      const { result } = renderHook(() =>
        useDisclosure({ isOpen: false, onIsOpenChange }),
      );

      act(() => {
        result.current.toggle();
      });

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(result.current.isOpen).toBe(false);
    });
  });

  it('keeps its functions stable across renders', () => {
    const { rerender, result } = renderHook(() => useDisclosure());
    const first = result.current;

    rerender();

    expect(result.current.open).toBe(first.open);
    expect(result.current.close).toBe(first.close);
    expect(result.current.toggle).toBe(first.toggle);
    expect(result.current.setIsOpen).toBe(first.setIsOpen);
  });
});
