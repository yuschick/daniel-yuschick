import { readStyle } from './readStyle';

export interface MeasureBlockSizeOptions {
  /** The element whose line box sets the content height, such as a label. */
  content: Element;
  /** The box being sized: its padding, border and minimum block size apply. */
  element: Element;
}

/** @param value - A computed length, such as `12px`. */
const toPixels = (value: string) => Number.parseFloat(value) || 0;

/**
 * The block size a box should render at: its content's line height plus its
 * block padding and borders, or its minimum block size when that's larger.
 * Stories compare a box's real height with it, so the check holds at every
 * viewport even when fluid tokens size the content.
 *
 * @param options - The box and the element inside it whose line sets its height.
 * @returns The expected block size in CSS pixels.
 */
export function measureBlockSize({
  content,
  element,
}: MeasureBlockSizeOptions): number {
  const read = (cssProperty: string) =>
    toPixels(readStyle({ cssProperty, element }));
  const contentSize =
    toPixels(readStyle({ cssProperty: 'line-height', element: content })) +
    read('padding-block-start') +
    read('padding-block-end') +
    read('border-block-start-width') +
    read('border-block-end-width');

  return Math.max(read('min-block-size'), contentSize);
}
