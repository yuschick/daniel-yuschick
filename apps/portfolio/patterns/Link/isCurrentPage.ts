import { isAppRoute } from './isAppRoute';

export interface IsCurrentPageOptions {
  /** The link's destination. */
  href: string;
  /** The current URL's path, as `usePathname()` returns it. */
  pathname: string;
}

/** A path without anything from its first `?` or `#`, and without one trailing `/` unless it's `/`. */
function toPath(url: string): string {
  const [path = ''] = url.split(/[?#]/, 1);

  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

/**
 * Tells whether a link points at the page being shown: an app route whose
 * path equals the current one, compared exactly, case and encoding as
 * written. It's the exact-match half of Navigation's rule (navigation D13):
 * a footer link has no subpages, so it's never an ancestor (accessibility D6).
 *
 * @returns `true` when the link is the current page.
 */
export function isCurrentPage({
  href,
  pathname,
}: IsCurrentPageOptions): boolean {
  return isAppRoute(href) && toPath(href) === toPath(pathname);
}
