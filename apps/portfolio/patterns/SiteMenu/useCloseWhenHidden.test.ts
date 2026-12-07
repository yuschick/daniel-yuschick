import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UsePopoverReturn } from '@dy/react';

import { useCloseWhenHidden } from './useCloseWhenHidden';

/** jsdom has no ResizeObserver, so a stand-in records what it's given. */
class ResizeObserverStub {
  static instances: ResizeObserverStub[] = [];

  callback: ResizeObserverCallback;
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    ResizeObserverStub.instances.push(this);
  }

  /** Reports the observed element at a border-box size. */
  resize(inlineSize: number, blockSize: number) {
    const entry = {
      borderBoxSize: [{ blockSize, inlineSize }],
    } as unknown as ResizeObserverEntry;

    this.callback([entry], this);
  }
}

const createStore = (isOpen: boolean): UsePopoverReturn => ({
  close: vi.fn(),
  isOpen,
  open: vi.fn(),
  setIsOpen: vi.fn(),
  toggle: vi.fn(),
});

describe('useCloseWhenHidden', () => {
  beforeEach(() => {
    ResizeObserverStub.instances = [];
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('closes an open menu once its wrapper measures 0 × 0', () => {
    const element = document.createElement('div');
    const store = createStore(true);

    renderHook(() => {
      useCloseWhenHidden({ element, store });
    });

    const [observer] = ResizeObserverStub.instances;
    expect(observer?.observe).toHaveBeenCalledWith(element);

    observer?.resize(0, 0);
    expect(store.close).toHaveBeenCalledTimes(1);
  });

  it('leaves the menu open while its wrapper has a size', () => {
    const store = createStore(true);

    renderHook(() => {
      useCloseWhenHidden({ element: document.createElement('div'), store });
    });

    ResizeObserverStub.instances[0]?.resize(44, 44);
    ResizeObserverStub.instances[0]?.resize(0, 44);
    expect(store.close).not.toHaveBeenCalled();
  });

  it('observes nothing while the menu is closed or before the wrapper mounts', () => {
    renderHook(() => {
      useCloseWhenHidden({
        element: document.createElement('div'),
        store: createStore(false),
      });
    });
    renderHook(() => {
      useCloseWhenHidden({ element: null, store: createStore(true) });
    });

    expect(ResizeObserverStub.instances).toHaveLength(0);
  });

  it('stops observing when it unmounts', () => {
    const { unmount } = renderHook(() => {
      useCloseWhenHidden({
        element: document.createElement('div'),
        store: createStore(true),
      });
    });

    unmount();
    expect(ResizeObserverStub.instances[0]?.disconnect).toHaveBeenCalledTimes(
      1,
    );
  });
});
