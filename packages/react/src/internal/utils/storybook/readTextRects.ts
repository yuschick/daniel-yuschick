/**
 * Measures the text inside an element, not the element's own box, so a story
 * can check where each line really renders.
 *
 * @param element - The element holding the text.
 * @returns One rectangle for each line box, in viewport coordinates.
 */
export function readTextRects(element: Element): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()];
}
