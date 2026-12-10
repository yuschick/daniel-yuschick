import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAnnouncerRegions } from './useAnnouncerRegions';

/** Renders the hook with a node in each region's ref, as Announcer gives it. */
function renderRegions() {
  const hook = renderHook(() => useAnnouncerRegions());
  const assertive = document.createElement('div');
  const polite = document.createElement('div');

  hook.result.current.assertiveRef.current = assertive;
  hook.result.current.politeRef.current = polite;

  return { ...hook, assertive, polite };
}

/** Runs the next animation frame, where a message is set (media-kit D9). */
function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

describe('useAnnouncerRegions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes a polite message by default', () => {
    const { assertive, polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({ message: 'Copied' });
    });
    nextFrame();

    expect(polite.textContent).toBe('Copied');
    expect(assertive.textContent).toBe('');
  });

  it('writes an assertive message to the assertive region', () => {
    const { assertive, polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({
        message: 'Failed',
        politeness: 'assertive',
      });
    });
    nextFrame();

    expect(assertive.textContent).toBe('Failed');
    expect(polite.textContent).toBe('');
  });

  it('empties the region before setting the same message again', () => {
    const { polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({ message: 'Copied' });
    });
    nextFrame();
    act(() => {
      result.current.announcer.announce({ message: 'Copied' });
    });

    expect(polite.textContent).toBe('');

    nextFrame();

    expect(polite.textContent).toBe('Copied');
  });

  it('clears after 5 seconds by default, and after clearAfterMs', () => {
    const { assertive, polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({ message: 'Copied' });
      result.current.announcer.announce({
        clearAfterMs: 1000,
        message: 'Now',
        politeness: 'assertive',
      });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(assertive.textContent).toBe('');
    expect(polite.textContent).toBe('Copied');

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(polite.textContent).toBe('');
  });

  it('keeps a message with clearAfterMs 0', () => {
    const { polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({ clearAfterMs: 0, message: 'Kept' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(polite.textContent).toBe('Kept');
  });

  it('restarts the clear timer for a new message', () => {
    const { polite, result } = renderRegions();

    act(() => {
      result.current.announcer.announce({ message: 'First' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(4000);
      result.current.announcer.announce({ message: 'Second' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(polite.textContent).toBe('Second');
  });

  it('cancels a pending message on unmount', () => {
    const { polite, result, unmount } = renderRegions();

    act(() => {
      result.current.announcer.announce({ message: 'Copied' });
    });
    unmount();
    nextFrame();

    expect(polite.textContent).toBe('');
  });

  it('keeps the announcer stable between renders', () => {
    const { rerender, result } = renderRegions();
    const { announcer } = result.current;

    rerender();

    expect(result.current.announcer).toBe(announcer);
  });
});
