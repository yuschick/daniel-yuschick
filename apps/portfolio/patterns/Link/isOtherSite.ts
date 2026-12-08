/** A scheme (`https:`) or a protocol-relative `//host`. */
const ABSOLUTE_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/**
 * Tells whether a link leaves for another site, which gets a trailing arrow.
 * A `mailto:` opens the mail client instead, so it gets none (D10).
 *
 * @param href - The link's destination.
 * @returns `true` for another site.
 */
export function isOtherSite(href: string): boolean {
  return ABSOLUTE_URL.test(href) && !href.startsWith('mailto:');
}
