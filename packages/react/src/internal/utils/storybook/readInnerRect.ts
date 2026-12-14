import { readPixels } from './readPixels';

export interface InnerRect {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

/**
 * Measures the box inside an element's border, for a border that's the same
 * width on every side.
 *
 * @param element - The element to measure.
 * @returns The edges of its padding box, in viewport coordinates.
 */
export function readInnerRect(element: Element): InnerRect {
  const { bottom, left, right, top } = element.getBoundingClientRect();
  const border = readPixels({
    cssProperty: 'border-block-start-width',
    element,
  });
  return {
    bottom: bottom - border,
    left: left + border,
    right: right - border,
    top: top + border,
  };
}
