import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import type { Globals } from 'storybook/internal/types';
import { addons } from 'storybook/preview-api';

import {
  COLOR_SCHEME_GLOBAL,
  DEFAULT_COLOR_SCHEME,
  isColorScheme,
} from './theme';
import type { ColorScheme } from './theme';

let currentColorScheme: ColorScheme = DEFAULT_COLOR_SCHEME;
const listeners = new Set<() => void>();

function applyColorScheme(colorScheme: ColorScheme) {
  currentColorScheme = colorScheme;
  // Every color token is a light-dark() pair, so this one property themes
  // every story and docs page in the preview at once.
  document.documentElement.style.colorScheme = colorScheme;
  listeners.forEach((listener) => {
    listener();
  });
}

function handleGlobals({ globals }: { globals?: Globals }) {
  const colorScheme: unknown = globals?.[COLOR_SCHEME_GLOBAL];
  if (isColorScheme(colorScheme) && colorScheme !== currentColorScheme) {
    applyColorScheme(colorScheme);
  }
}

/**
 * Follows the theme toggle's global in the preview. It listens on Storybook's
 * channel rather than in a decorator, so docs pages with no story follow it
 * too. Runs once, when the preview loads.
 */
export function syncColorScheme() {
  void addons.ready().then((channel) => {
    channel.on(SET_GLOBALS, handleGlobals);
    channel.on(GLOBALS_UPDATED, handleGlobals);
  });
}

/** For `useSyncExternalStore`: the docs container re-themes on a change. */
export function subscribeToColorScheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readColorScheme(): ColorScheme {
  return currentColorScheme;
}
