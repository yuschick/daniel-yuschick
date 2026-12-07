import NextLink from 'next/link';

import type { AnchorAsProps } from '@dy/react';

import { isAppRoute } from './isAppRoute';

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
