import { act, render, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Announcer } from './Announcer';
import { useAnnouncer } from './useAnnouncer';

function wrapper({ children }: { children: ReactNode }) {
  return <Announcer>{children}</Announcer>;
}

/** The two regions, by their `aria-live` value. */
function regions() {
  return {
    assertive: document.querySelector('[aria-live="assertive"]'),
    polite: document.querySelector('[aria-live="polite"]'),
  };
}

/** Runs the next animation frame, where a message is set (D9). */
function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

describe('Announcer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders both regions empty and atomic, before its children', () => {
    const { container } = render(
      <Announcer>
        <p>Content</p>
      </Announcer>,
    );
    const { assertive, polite } = regions();

    expect(polite?.textContent).toBe('');
    expect(assertive?.textContent).toBe('');
    expect(polite?.getAttribute('aria-atomic')).toBe('true');
    expect(assertive?.getAttribute('aria-atomic')).toBe('true');
    expect(container.lastElementChild?.textContent).toBe('Content');
  });

  it('writes a polite message by default', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'Copied' });
    });
    nextFrame();

    expect(regions().polite?.textContent).toBe('Copied');
    expect(regions().assertive?.textContent).toBe('');
  });

  it('writes an assertive message to the assertive region', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'Failed', politeness: 'assertive' });
    });
    nextFrame();

    expect(regions().assertive?.textContent).toBe('Failed');
    expect(regions().polite?.textContent).toBe('');
  });

  it('empties the region before setting the same message again', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'Copied' });
    });
    nextFrame();
    act(() => {
      result.current.announce({ message: 'Copied' });
    });

    expect(regions().polite?.textContent).toBe('');

    nextFrame();

    expect(regions().polite?.textContent).toBe('Copied');
  });

  it('clears after 5 seconds by default, and after clearAfterMs', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'Copied' });
      result.current.announce({
        clearAfterMs: 1000,
        message: 'Now',
        politeness: 'assertive',
      });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(regions().assertive?.textContent).toBe('');
    expect(regions().polite?.textContent).toBe('Copied');

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(regions().polite?.textContent).toBe('');
  });

  it('keeps a message with clearAfterMs 0', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ clearAfterMs: 0, message: 'Kept' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(regions().polite?.textContent).toBe('Kept');
  });

  it('restarts the clear timer for a new message', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'First' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(4000);
      result.current.announce({ message: 'Second' });
    });
    nextFrame();
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(regions().polite?.textContent).toBe('Second');
  });

  it('keeps announce stable between renders', () => {
    const { rerender, result } = renderHook(() => useAnnouncer(), { wrapper });
    const { announce } = result.current;

    rerender();

    expect(result.current.announce).toBe(announce);
  });
});

describe('useAnnouncer', () => {
  it('throws outside Announcer', () => {
    expect(() => renderHook(() => useAnnouncer())).toThrow(/Announcer/);
  });
});
