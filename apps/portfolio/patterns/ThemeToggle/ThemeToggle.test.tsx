import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ThemeToggle } from './ThemeToggle';

const STORAGE_KEY = 'color-scheme';

/** jsdom has no matchMedia, so a stand-in plays the device. */
const device = {
  isDark: true,
  listeners: new Set<() => void>(),
};

const setDevice = async (isDark: boolean) => {
  device.isDark = isDark;
  await act(async () => {
    device.listeners.forEach((listener) => {
      listener();
    });
    await Promise.resolve();
  });
};

/** Waits for the observer that tells React the attribute changed. */
const press = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
    await Promise.resolve();
  });
};

const readAttribute = () =>
  document.documentElement.getAttribute('data-color-scheme');
const readName = () => screen.getByRole('button').getAttribute('aria-label');

describe('ThemeToggle', () => {
  beforeEach(() => {
    device.isDark = true;
    vi.stubGlobal('matchMedia', () => ({
      addEventListener: (_type: string, listener: () => void) => {
        device.listeners.add(listener);
      },
      get matches() {
        return device.isDark;
      },
      removeEventListener: (_type: string, listener: () => void) => {
        device.listeners.delete(listener);
      },
    }));
  });

  afterEach(() => {
    // First, so nothing is listening when the page is reset
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-color-scheme');
  });

  it('follows the device until it is pressed', async () => {
    render(<ThemeToggle />);
    expect(readName()).toBe('Switch to light theme');

    await setDevice(false);
    expect(readName()).toBe('Switch to dark theme');
    expect(readAttribute()).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('pins and remembers the other theme, on the same button', async () => {
    render(<ThemeToggle />);
    const button = screen.getByRole('button');

    await press();

    expect(readAttribute()).toBe('light');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('light');
    expect(readName()).toBe('Switch to dark theme');
    // The button stays, so it can't lose focus.
    expect(screen.getByRole('button')).toBe(button);
  });

  it("goes back to following the device on the device's own theme", async () => {
    render(<ThemeToggle />);

    await press();
    await press();

    expect(readAttribute()).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    await setDevice(false);
    expect(readName()).toBe('Switch to dark theme');
  });

  it('keeps a pinned theme when the device changes', async () => {
    render(<ThemeToggle />);

    await press();
    await setDevice(false);

    expect(readAttribute()).toBe('light');
    expect(readName()).toBe('Switch to dark theme');
  });

  it('starts from the saved theme', () => {
    window.localStorage.setItem(STORAGE_KEY, 'light');
    render(<ThemeToggle />);

    expect(readAttribute()).toBe('light');
    expect(readName()).toBe('Switch to dark theme');
  });

  it('follows a choice made in another tab', async () => {
    render(<ThemeToggle />);

    window.localStorage.setItem(STORAGE_KEY, 'light');
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
      await Promise.resolve();
    });

    expect(readName()).toBe('Switch to dark theme');
  });

  it('still switches when the browser blocks storage', async () => {
    const block = () => {
      throw new Error('Blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(block);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(block);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(block);
    render(<ThemeToggle />);

    await press();
    expect(readAttribute()).toBe('light');

    await press();
    expect(readAttribute()).toBeNull();
  });

  it('stops listening when it unmounts', () => {
    const { unmount } = render(<ThemeToggle />);

    expect(device.listeners.size).toBe(1);
    unmount();
    expect(device.listeners.size).toBe(0);
  });

  it('renders both glyphs on the server, for CSS to choose from', () => {
    const html = renderToString(<ThemeToggle />);

    expect(html.match(/<svg/g)).toHaveLength(2);
  });
});
