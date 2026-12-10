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

  it('gives useAnnouncer an announce that writes to its regions', () => {
    const { result } = renderHook(() => useAnnouncer(), { wrapper });

    act(() => {
      result.current.announce({ message: 'Copied' });
      result.current.announce({ message: 'Failed', politeness: 'assertive' });
    });
    nextFrame();

    expect(regions().polite?.textContent).toBe('Copied');
    expect(regions().assertive?.textContent).toBe('Failed');
  });
});
