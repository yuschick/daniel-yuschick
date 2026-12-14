import { readStyle } from './readStyle';
import type { ReadStyleOptions } from './readStyle';

/**
 * Reads one rendered CSS length as a number, such as `12` for `12px`.
 *
 * @param options - The element to read and the CSS property, in kebab-case.
 * @returns The property's computed size in CSS pixels, or `NaN` when it isn't a length.
 */
export function readPixels(options: ReadStyleOptions): number {
  return Number.parseFloat(readStyle(options));
}
