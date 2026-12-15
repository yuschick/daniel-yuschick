import { createElement, useEffect, useRef } from 'react';
import { Button } from 'storybook/internal/components';
import {
  addons,
  types,
  useGlobals,
  useStorybookApi,
} from 'storybook/manager-api';
import type { ThemeVars } from 'storybook/theming';

import { MoonIcon } from '@dy/icons/react/MoonIcon';
import { SunIcon } from '@dy/icons/react/SunIcon';
import {
  COLOR_SCHEME_GLOBAL,
  isColorScheme,
  themes,
} from '@dy/storybook-config/theme';
import type { ColorScheme } from '@dy/storybook-config/theme';

const ADDON_ID = 'dy/color-scheme';
const STORAGE_KEY = 'dy-color-scheme';

const TOGGLE_LABELS = {
  dark: 'Switch to light theme',
  light: 'Switch to dark theme',
} satisfies Record<ColorScheme, string>;

/**
 * The Logo's mark, as markup: the manager UI runs its own copy of React, too
 * old for @dy/react, so it can't render the component. The paths are copied
 * from packages/react/src/components/Logo/Logo.tsx; change them together.
 * The name beside it is the brand link's text, so the mark is hidden.
 */
function renderBrandTitle(markColor: string): string {
  const paths = [
    'M17.0276 71.3135H30.5724L13.5447 122.686H0L17.0276 71.3135Z',
    'M77.0228 71.3135H90.5675L73.5398 122.686H59.9951L77.0228 71.3135Z',
    'M69.4758 0H83.0206L42.5799 122.686H29.0352L69.4758 0Z',
    'M105.455 71.3135H119L78.5594 194H65.0146L105.455 71.3135Z',
  ]
    .map((path) => `<path d="${path}" />`)
    .join('');

  return `<span style="display: inline-flex; align-items: center; gap: 0.5rem;">
    <svg viewBox="0 0 119 194" fill="${markColor}" aria-hidden="true" focusable="false" style="block-size: 1.75rem; inline-size: auto;">${paths}</svg>
    <span>Daniel Yuschick</span>
  </span>`;
}

function createBrandedTheme(colorScheme: ColorScheme): ThemeVars {
  const theme = themes[colorScheme];
  return {
    ...theme,
    // Storybook renders the title as markup only when the image is null;
    // undefined shows its own logo. Its types allow only string or undefined,
    // so null needs a cast: no annotation or guard can express it.
    brandImage: null as unknown as undefined,
    brandTitle: renderBrandTitle(theme.colorPrimary),
    brandUrl: './',
  };
}

/** The visitor's last choice, or their device's scheme until they make one. */
function readInitialColorScheme(): ColorScheme {
  const storedColorScheme = localStorage.getItem(STORAGE_KEY);
  if (isColorScheme(storedColorScheme)) {
    return storedColorScheme;
  }
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

const initialColorScheme = readInitialColorScheme();

/**
 * Switches Storybook between the light and dark themes the tokens build. The
 * UI's theme is set through Storybook's options; the global carries the
 * scheme to the stories and docs pages.
 */
const ColorSchemeToggle = function ColorSchemeToggle() {
  const api = useStorybookApi();
  const [globals, updateGlobals] = useGlobals();
  const internalHasSyncedRef = useRef(false);

  const globalColorScheme: unknown = globals[COLOR_SCHEME_GLOBAL];
  const colorScheme = isColorScheme(globalColorScheme)
    ? globalColorScheme
    : initialColorScheme;

  // The preview starts in its own default. Once its globals arrive, move it
  // to the scheme the UI opened in.
  useEffect(() => {
    if (internalHasSyncedRef.current || !isColorScheme(globalColorScheme)) {
      return;
    }
    internalHasSyncedRef.current = true;
    if (globalColorScheme !== initialColorScheme) {
      updateGlobals({ [COLOR_SCHEME_GLOBAL]: initialColorScheme });
    }
  }, [globalColorScheme, updateGlobals]);

  useEffect(() => {
    api.setOptions({ theme: createBrandedTheme(colorScheme) });
  }, [api, colorScheme]);

  const handleClick = () => {
    const nextColorScheme = colorScheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, nextColorScheme);
    updateGlobals({ [COLOR_SCHEME_GLOBAL]: nextColorScheme });
  };

  const ThemeIcon = colorScheme === 'dark' ? SunIcon : MoonIcon;

  // The manager compiles JSX for a global React it doesn't define, so this
  // file builds its elements with createElement.
  return createElement(
    Button,
    {
      ariaLabel: TOGGLE_LABELS[colorScheme],
      variant: 'ghost',
      padding: 'small',
      onClick: handleClick,
    },
    createElement(ThemeIcon, {
      'aria-hidden': 'true',
      focusable: 'false',
      width: 16,
      height: 16,
    }),
  );
};

addons.setConfig({ theme: createBrandedTheme(initialColorScheme) });

addons.register(ADDON_ID, () => {
  addons.add(`${ADDON_ID}/toggle`, {
    type: types.TOOL,
    title: 'Color scheme',
    match: () => true,
    render: () => createElement(ColorSchemeToggle),
  });
});
