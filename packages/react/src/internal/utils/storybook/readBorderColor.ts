import { readStyle } from './readStyle';

/**
 * Reads the rendered color of a border that's the same on every side.
 *
 * @param element - The element with the border.
 * @returns The computed color of its block-start border.
 */
export function readBorderColor(element: Element): string {
  return readStyle({ cssProperty: 'border-block-start-color', element });
}
