'use client';

import type { ColorScheme } from '@portfolio-utils/colorScheme';
import {
  COLOR_SCHEME_ATTRIBUTE,
  COLOR_SCHEME_STORAGE_KEY,
  isColorScheme,
} from '@portfolio-utils/colorScheme';
import { useLayoutEffect, useSyncExternalStore } from 'react';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** The theme the device asks for. */
const readDeviceScheme = (): ColorScheme =>
  window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';

/** The theme on screen: the pinned one, or the device's. */
const readColorScheme = (): ColorScheme => {
  const pinnedScheme = document.documentElement.getAttribute(
    COLOR_SCHEME_ATTRIBUTE,
  );

  return isColorScheme(pinnedScheme) ? pinnedScheme : readDeviceScheme();
};

/** The server can't know the device's theme, so it names the dark one's action. */
const readServerColorScheme = (): ColorScheme => 'dark';

/** Pins a theme on the page, or goes back to following the device. */
const pinColorScheme = (scheme: ColorScheme | null) => {
  if (scheme) {
    document.documentElement.setAttribute(COLOR_SCHEME_ATTRIBUTE, scheme);
  } else {
    document.documentElement.removeAttribute(COLOR_SCHEME_ATTRIBUTE);
  }
};

/** Pins what's saved. Storage throws when the browser blocks it: keep the page as it is. */
const pinSavedColorScheme = () => {
  try {
    const savedScheme = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);

    pinColorScheme(isColorScheme(savedScheme) ? savedScheme : null);
  } catch {
    // The choice still works on this page, it just isn't remembered.
  }
};

/** Saves a theme, or forgets it. */
const saveColorScheme = (scheme: ColorScheme | null) => {
  try {
    if (scheme) {
      window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
    } else {
      window.localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    }
  } catch {
    // As above: blocked storage only costs the memory of the choice.
  }
};

/** Reports a new theme from the device, from another tab, or from the toggle. */
const subscribe = (onChange: () => void) => {
  const deviceQuery = window.matchMedia(DARK_QUERY);
  const attributeObserver = new MutationObserver(onChange);

  const handleStorage = ({ key }: StorageEvent) => {
    // The key is null when another tab clears all of the site's storage.
    if (key === COLOR_SCHEME_STORAGE_KEY || key === null) {
      pinSavedColorScheme();
    }
  };

  attributeObserver.observe(document.documentElement, {
    attributeFilter: [COLOR_SCHEME_ATTRIBUTE],
  });
  deviceQuery.addEventListener('change', onChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    attributeObserver.disconnect();
    deviceQuery.removeEventListener('change', onChange);
    window.removeEventListener('storage', handleStorage);
  };
};

/** Switches to the other theme. Choosing the device's own goes back to following it. */
const toggleColorScheme = () => {
  const nextScheme = readColorScheme() === 'dark' ? 'light' : 'dark';
  const pinnedScheme = nextScheme === readDeviceScheme() ? null : nextScheme;

  pinColorScheme(pinnedScheme);
  saveColorScheme(pinnedScheme);
};

export interface UseColorSchemeReturn {
  /** The theme on screen, pinned or from the device. */
  colorScheme: ColorScheme;
  /** Switches to the other theme and remembers it. */
  toggleColorScheme: () => void;
}

/**
 * The site's theme and the way to switch it (home-shell D20). The attribute
 * on `<html>` is the state, so the page, the inline script and every tab
 * agree, and React only reads it.
 *
 * @returns The theme on screen, and its toggle.
 */
export function useColorScheme(): UseColorSchemeReturn {
  const colorScheme = useSyncExternalStore(
    subscribe,
    readColorScheme,
    readServerColorScheme,
  );

  // Strict Mode's remount in development drops what the inline script set.
  useLayoutEffect(pinSavedColorScheme, []);

  return { colorScheme, toggleColorScheme };
}
