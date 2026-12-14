import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnnounceOptions } from './Announcer.types';
import { useAnnouncerRegions } from './useAnnouncerRegions';

interface RenderRegionsOptions {
  isStrict?: boolean;
}

/** Renders the hook with a node in each region's ref, as Announcer gives it. */
function renderRegions({ isStrict = false }: RenderRegionsOptions = {}) {
  const hook = renderHook(
    () => useAnnouncerRegions(),
    isStrict ? { wrapper: StrictMode } : {},
  );
  const assertive = document.createElement('div');
  const polite = document.createElement('div');
  hook.result.current.assertiveRef.current = assertive;
  hook.result.current.politeRef.current = polite;

  const announce = (options: AnnounceOptions) => {
    act(() => {
      hook.result.current.announcer.announce(options);
    });
  };

  return { ...hook, announce, assertive, polite };
}

/** Runs the next animation frame, where a message is written. */
function nextFrame() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

function advance(durationMs: number) {
  act(() => {
    vi.advanceTimersByTime(durationMs);
  });
}

describe('useAnnouncerRegions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes a polite message by default, in the next frame', () => {
    const { announce, assertive, polite } = renderRegions();

    announce({ message: 'Copied' });
    expect(polite.textContent).toBe('');

    nextFrame();
    expect(polite.textContent).toBe('Copied');
    expect(assertive.textContent).toBe('');
  });

  it('writes an assertive message to the assertive region only', () => {
    const { announce, assertive, polite } = renderRegions();

    announce({ message: 'Failed', politeness: 'assertive' });
    nextFrame();

    expect(assertive.textContent).toBe('Failed');
    expect(polite.textContent).toBe('');
  });

  it('writes the message as plain text', () => {
    const { announce, polite } = renderRegions();

    announce({ message: '<b>Copied</b>' });
    nextFrame();

    expect(polite.textContent).toBe('<b>Copied</b>');
    expect(polite.children).toHaveLength(0);
  });

  it('empties the region before it writes the same message again', () => {
    const { announce, polite } = renderRegions();

    announce({ message: 'Copied' });
    nextFrame();
    announce({ message: 'Copied' });
    expect(polite.textContent).toBe('');

    nextFrame();
    expect(polite.textContent).toBe('Copied');
  });

  it('writes only the second of two messages in the same frame', async () => {
    const { announce, polite } = renderRegions();
    const written: (string | null)[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          written.push(node.textContent);
        }
      }
    });
    observer.observe(polite, { childList: true });

    announce({ message: 'First' });
    announce({ message: 'Second' });
    nextFrame();
    await Promise.resolve();
    observer.disconnect();

    expect(written).toEqual(['Second']);
  });

  it('keeps the regions independent', () => {
    const { announce, assertive, polite } = renderRegions();

    announce({ message: 'Failed', politeness: 'assertive' });
    announce({ clearAfterMs: 1000, message: 'Copied' });
    nextFrame();
    expect(assertive.textContent).toBe('Failed');
    expect(polite.textContent).toBe('Copied');

    advance(1000);
    expect(assertive.textContent).toBe('Failed');
    expect(polite.textContent).toBe('');
  });

  it('clears 5000ms after the message is written by default', () => {
    const { announce, polite } = renderRegions();

    announce({ message: 'Copied' });
    nextFrame();
    advance(4999);
    expect(polite.textContent).toBe('Copied');

    advance(1);
    expect(polite.textContent).toBe('');
  });

  it('clears after a custom clearAfterMs', () => {
    const { announce, polite } = renderRegions();

    announce({ clearAfterMs: 1000, message: 'Copied' });
    nextFrame();
    advance(999);
    expect(polite.textContent).toBe('Copied');

    advance(1);
    expect(polite.textContent).toBe('');
  });

  it('keeps the message with clearAfterMs 0, until the next one', () => {
    const { announce, polite } = renderRegions();

    announce({ clearAfterMs: 0, message: 'Kept' });
    nextFrame();
    advance(60_000);
    expect(polite.textContent).toBe('Kept');

    announce({ message: 'Next' });
    nextFrame();
    expect(polite.textContent).toBe('Next');
  });

  it('restarts the clear timer for a new message', () => {
    const { announce, polite } = renderRegions();

    announce({ message: 'First' });
    nextFrame();
    advance(4000);
    announce({ message: 'Second' });
    nextFrame();
    advance(4000);
    expect(polite.textContent).toBe('Second');

    advance(1000);
    expect(polite.textContent).toBe('');
  });

  it('cancels the pending frames of both regions on unmount', () => {
    const { announce, assertive, polite, unmount } = renderRegions();

    announce({ message: 'Copied' });
    announce({ message: 'Failed', politeness: 'assertive' });
    expect(vi.getTimerCount()).toBe(2);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(polite.textContent).toBe('');
    expect(assertive.textContent).toBe('');
  });

  it('cancels the clear timers of both regions on unmount', () => {
    const { announce, unmount } = renderRegions();

    announce({ message: 'Copied' });
    announce({ message: 'Failed', politeness: 'assertive' });
    nextFrame();
    expect(vi.getTimerCount()).toBe(2);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('still announces in Strict Mode, which runs the cleanup on mount', () => {
    const { announce, polite } = renderRegions({ isStrict: true });

    announce({ message: 'Copied' });
    nextFrame();

    expect(polite.textContent).toBe('Copied');
  });

  it('keeps the announcer and announce stable between renders', () => {
    const { rerender, result } = renderRegions();
    const { announcer } = result.current;

    rerender();

    expect(result.current.announcer).toBe(announcer);
    expect(result.current.announcer.announce).toBe(announcer.announce);
  });
});
