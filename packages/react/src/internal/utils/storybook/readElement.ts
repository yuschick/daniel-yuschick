export interface ReadElementOptions {
  /** What the story expected to find, for the error, such as `the panel`. */
  description?: string;
  node: Element | null | undefined;
}

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';

/** Read from the node, not `instanceof`, which fails for an element in another frame. */
const isHTMLElement = (node: Element | null | undefined): node is HTMLElement =>
  node?.namespaceURI === HTML_NAMESPACE;

/**
 * Narrows the result of a query to an `HTMLElement`, so a story can use it
 * without a cast (TS-09) and fails with a clear error when it isn't there.
 *
 * @param options - The queried node, and what it should be.
 * @returns The same node, as an `HTMLElement`.
 * @throws When the node is missing or isn't an HTML element.
 */
export function readElement({
  description = 'an element',
  node,
}: ReadElementOptions): HTMLElement {
  if (!isHTMLElement(node)) {
    throw new Error(`Expected ${description} to render.`);
  }
  return node;
}
