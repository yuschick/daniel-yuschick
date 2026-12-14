import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Announcer } from './Announcer';
import { useAnnouncer } from './useAnnouncer';

const renderUseAnnouncer = () =>
  renderHook(() => useAnnouncer(), { wrapper: Announcer });

const readRegion = (politeness: string) =>
  document.querySelector(`[aria-live="${politeness}"]`)?.textContent;

describe('useAnnouncer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("returns an announce that writes to Announcer's regions", () => {
    const { result } = renderUseAnnouncer();

    act(() => {
      result.current.announce({ message: 'Copied' });
      result.current.announce({ message: 'Failed', politeness: 'assertive' });
      vi.advanceTimersToNextFrame();
    });

    expect(readRegion('polite')).toBe('Copied');
    expect(readRegion('assertive')).toBe('Failed');
  });

  it('does nothing after Announcer unmounts', () => {
    const { result, unmount } = renderUseAnnouncer();
    const { announce } = result.current;
    expect(readRegion('polite')).toBe('');

    unmount();
    announce({ message: 'Copied' });

    expect(vi.getTimerCount()).toBe(0);
  });

  it('renders on the server, after both empty regions', () => {
    function Content() {
      useAnnouncer();
      return createElement('p', null, 'Content');
    }

    const server = document.createElement('div');
    server.innerHTML = renderToString(
      createElement(Announcer, null, createElement(Content)),
    );

    expect(
      [...server.children].map((element) => element.getAttribute('aria-live')),
    ).toEqual(['polite', 'assertive', null]);
    expect(server.textContent).toBe('Content');
  });

  it('throws outside Announcer', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useAnnouncer())).toThrow(
      new Error('useAnnouncer must be used inside Announcer.'),
    );
  });
});
