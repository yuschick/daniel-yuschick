// Decisions about how Figma values become CSS. Changing a value here changes
// the generated CSS for every consumer.

/** Root font size Figma's px values are designed against: 16px = 1rem. */
export const BASE_FONT_SIZE = 16;

/** Theme and mode emitted on `:root`; others need `data-theme`. */
export const DEFAULT_THEME = 'rhubarb';

/** Appended to every font family without its own fallbacks (CSS-13 / defensive-css). */
export const FONT_FALLBACK = ['system-ui', 'sans-serif'];

/**
 * Fallbacks for families the default stack doesn't suit. Code loses its
 * alignment in a proportional font, so monospace falls back to monospace.
 * Keyed by the primitive that names the family, and every token that
 * references it gets the same stack.
 */
export const FONT_FALLBACK_OVERRIDES = new Map([
  ['dy-font-family-mono', ['ui-monospace', 'monospace']],
]);

/**
 * CSS meanings Figma can't store: a percentage, and "fully rounded" at any size.
 * Keyed by CSS custom property name, without the leading `--`.
 */
export const VALUE_OVERRIDES = new Map([
  ['dy-border-radius-circle', '50%'],
  ['dy-border-radius-pill', '9999px'],
]);

/** Dimensions that stay in px instead of scaling with the root font size. */
export const PX_DIMENSION = /^dy-border-width-/;

/** Source files that resolve references but never ship to CSS. */
export const HIDDEN_FILE = /^(primitives|compact|light|theme\.[^.]+)\.json$/;

/**
 * Fluid tokens. Figma's "Portfolio Compact" collection holds the 390px value of
 * each fluid token as `dy/compact/<path>`; the usual collections hold the
 * 1440px value at `<path>`. The build pairs the two into one clamp() under the
 * usual name, so components never see either endpoint.
 */
export const COMPACT_PREFIX = 'dy-compact-';

/** Foundation tokens holding the fluid range. Build-only, never shipped. */
export const FLUID_RANGE = {
  compact: 'dy-viewport-compact',
  wide: 'dy-viewport-wide',
};

/**
 * Light mode. Figma's "Portfolio Light" collection and its light effect styles
 * hold the light value of each themed token as `dy/light/<path>`; the usual
 * collections hold the dark value at `<path>`. They're separate collections
 * because Figma's free plan allows one mode each. The build pairs the two with
 * light-dark() under the usual name.
 */
export const LIGHT_PREFIX = 'dy-light-';

/** Tokens the build reads but never ships, wherever they live. */
export const BUILD_ONLY_TOKEN = /^dy-(viewport|light)-/;

/** The viewport unit fluid values scale with: the logical inline size. */
export const FLUID_UNIT = 'vi';

/** Fluid tokens whose range must stay zoom-safe (WCAG 1.4.4). */
export const FLUID_FONT_SIZE = /^dy-font-size-/;

/**
 * The largest end of a fluid font size may be at most 2.5 times its smallest.
 * At 500% zoom the smallest end grows 5×, and WCAG 1.4.4 needs 2× the largest,
 * so 5 × min ≥ 2 × max. The same limit and reasoning as Daniel Yuschick's
 * `defensive-css/no-unsafe-clamp-font-size` Stylelint rule, which can't see
 * through var() to check these tokens itself. Research:
 * https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/
 */
export const MAX_FLUID_FONT_RATIO = 2.5;

/** Source files holding theme- and mode-dependent color. */
export const COLOR_FILE = /^color\.[^.]+\.json$/;

/**
 * Token types that ship in the themes layer wherever they're defined: a
 * shadow's colour is a colour token, so its value depends on the theme too.
 */
export const THEMED_TYPES = new Set(['shadow']);
