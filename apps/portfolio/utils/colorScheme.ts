/** The site's two themes, as CSS's `color-scheme` names them. */
export type ColorScheme = 'dark' | 'light';

/** Where the reader's choice is kept. Absent while the site follows the device. */
export const COLOR_SCHEME_STORAGE_KEY = 'color-scheme';

/** The attribute on `<html>` that pins a theme, which base.css turns into `color-scheme`. */
export const COLOR_SCHEME_ATTRIBUTE = 'data-color-scheme';

/**
 * The inline script that pins a saved theme while the HTML is parsed, so the
 * page never paints in the wrong one first (home-shell D20). Storage throws
 * when the browser blocks it, and the site then follows the device.
 */
export const COLOR_SCHEME_SCRIPT = `(function(){try{var scheme=localStorage.getItem('${COLOR_SCHEME_STORAGE_KEY}');if(scheme==='light'||scheme==='dark')document.documentElement.setAttribute('${COLOR_SCHEME_ATTRIBUTE}',scheme)}catch(error){}})()`;

/**
 * Checks that a value read from the page or from storage is a theme.
 *
 * @param value - What was read.
 * @returns Whether it's `light` or `dark`.
 */
export function isColorScheme(value: unknown): value is ColorScheme {
  return value === 'light' || value === 'dark';
}
