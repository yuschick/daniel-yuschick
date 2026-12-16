import type { ThemeVars } from 'storybook/theming';
import { create } from 'storybook/theming/create';

import manifest from '@dy/tokens/manifest.json' with { type: 'json' };

/** The two color schemes the tokens ship, as `light-dark()` pairs. */
export const COLOR_SCHEMES = ['light', 'dark'] as const;
export type ColorScheme = (typeof COLOR_SCHEMES)[number];

/** The Storybook global the toolbar's theme toggle sets. */
export const COLOR_SCHEME_GLOBAL = 'colorScheme';

/**
 * The scheme stories start in before Storybook's UI says otherwise, and the
 * one tests run in, since they have no UI.
 */
export const DEFAULT_COLOR_SCHEME: ColorScheme = 'dark';

export function isColorScheme(value: unknown): value is ColorScheme {
  return COLOR_SCHEMES.some((colorScheme) => colorScheme === value);
}

/** Root font size in px, to turn the radius tokens' rem into Storybook's px. */
const ROOT_FONT_SIZE = 16;

type TokenName = keyof typeof manifest.tokens;

interface ReadColorOptions {
  colorScheme: ColorScheme;
  name: TokenName;
}

/**
 * A color token's value in one scheme, as hex. Storybook's UI runs colors
 * through a library that can't read `oklch()`, so the token build writes each
 * opaque color's hex beside it in the manifest.
 */
function readColor({ colorScheme, name }: ReadColorOptions): string {
  const token = manifest.tokens[name];
  if (!('hex' in token)) {
    throw new Error(`${name} has no hex value: only opaque colors have one.`);
  }
  return token.hex[colorScheme];
}

function readValue(name: TokenName): string {
  return String(manifest.tokens[name].value);
}

function readRadius(name: TokenName): number {
  return Number.parseFloat(readValue(name)) * ROOT_FONT_SIZE;
}

/**
 * Storybook's UI and docs pages in one scheme. Each slot gets the semantic
 * token for the same job, so its contrast pairs hold.
 *
 * `colorSecondary` is the focus color, not the brand: Storybook draws its
 * focus ring with it, and the selected sidebar item's background, under white
 * text it doesn't let a theme change. Only the focus token keeps 3:1 against
 * the sidebar and 4.5:1 under that white in both schemes (A11Y-07, A11Y-08).
 * The brand color goes where it passes, on accents and the toolbar.
 */
function createTheme(colorScheme: ColorScheme): ThemeVars {
  const color = (name: TokenName) => readColor({ colorScheme, name });

  return create({
    base: colorScheme,
    colorPrimary: color('dy-color-text-brand'),
    colorSecondary: color('dy-color-border-focus'),
    appBg: color('dy-color-surface-sunken'),
    appContentBg: color('dy-color-surface-page'),
    appHoverBg: color('dy-color-surface-action-subtle-hover'),
    appPreviewBg: color('dy-color-surface-page'),
    appBorderColor: color('dy-color-border-subtle'),
    appBorderRadius: readRadius('dy-border-radius-rounded'),
    fontBase: readValue('dy-font-family-body'),
    fontCode: readValue('dy-font-family-code'),
    textColor: color('dy-color-text-default'),
    textInverseColor: color('dy-color-text-inverse'),
    textMutedColor: color('dy-color-text-subtle'),
    barTextColor: color('dy-color-text-subtle'),
    barHoverColor: color('dy-color-text-brand'),
    barSelectedColor: color('dy-color-text-brand'),
    barBg: color('dy-color-surface-page'),
    buttonBg: color('dy-color-surface-raised'),
    buttonBorder: color('dy-color-border-default'),
    booleanBg: color('dy-color-surface-sunken'),
    booleanSelectedBg: color('dy-color-surface-raised'),
    inputBg: color('dy-color-surface-sunken'),
    inputBorder: color('dy-color-border-default'),
    inputTextColor: color('dy-color-text-default'),
    inputBorderRadius: readRadius('dy-border-radius-rounded'),
  });
}

/** Storybook's theme for each scheme, shared by its UI and the docs pages. */
export const themes = {
  dark: createTheme('dark'),
  light: createTheme('light'),
} satisfies Record<ColorScheme, ThemeVars>;
