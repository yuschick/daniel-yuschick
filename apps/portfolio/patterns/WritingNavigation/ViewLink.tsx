import NextLink from 'next/link';

import type { NavigationItemAsProps } from '@dy/react';

/**
 * A `Navigation.Item` link between Writing's views. It leaves the scroll
 * position alone: only the section below the sub-navigation changes, so the
 * clicked link stays where it was (writing D8).
 */
export const ViewLink = function ViewLink({
  children,
  href,
  ...htmlAttributes
}: NavigationItemAsProps) {
  return (
    <NextLink href={href} {...htmlAttributes} scroll={false}>
      {children}
    </NextLink>
  );
};
