import { Link } from '@portfolio-patterns/Link';

import type { NavigationItemAsProps } from '@dy/react';

/**
 * A `Navigation.Item` link that's never marked current. Articles lives at
 * `/writing`, an ancestor of every other view's path, so Navigation would
 * mark it current beside Books (writing D4). TODO: replace it with an
 * exact-match option once `/spec navigation` adds one.
 */
export const AncestorLink = function AncestorLink({
  'aria-current': _ariaCurrent,
  ...htmlAttributes
}: NavigationItemAsProps) {
  return <Link {...htmlAttributes} />;
};
