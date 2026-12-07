import NextLink from 'next/link';

import type { AnchorAsProps } from '@dy/react';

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

/**
 * Adapts Next's `Link` to `Anchor`'s and `Navigation.Item`'s `as` prop. Every
 * link passes `as={Link}`, and this decides: Next's `Link` for an app route,
 * a plain `<a>` for anything else, such as another site, a `mailto:`, a
 * fragment or a file (home-shell D10).
 */
export const Link = function Link({
  children,
  href,
  ...htmlAttributes
}: AnchorAsProps) {
  if (isAppRoute(href)) {
    return (
      <NextLink href={href} {...htmlAttributes}>
        {children}
      </NextLink>
    );
  }

  return (
    <a href={href} {...htmlAttributes}>
      {children}
    </a>
  );
};
