import { readPixels } from './readPixels';

/**
 * Converts a `rem` size to pixels at the page's current root font size.
 *
 * @param rem - The size in `rem`.
 * @returns The size in CSS pixels.
 */
export function remToPixels(rem: number): number {
  return (
    rem *
    readPixels({ cssProperty: 'font-size', element: document.documentElement })
  );
}
