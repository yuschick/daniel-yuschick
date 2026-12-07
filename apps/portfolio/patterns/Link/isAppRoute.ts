/**
 * An app route starts with one `/` (not `//`, which is another host) and has
 * no file extension in its path, so `/rss.xml` stays a plain link (D10).
 */
const APP_ROUTE = /^\/(?!\/)[^.?#]*(?:[?#].*)?$/;

/**
 * Tells whether an `href` is a route this app renders.
 *
 * @param href - The link's destination.
 * @returns `true` for an app route, which Next's `Link` can prefetch.
 */
export function isAppRoute(href: string): boolean {
  return APP_ROUTE.test(href);
}
