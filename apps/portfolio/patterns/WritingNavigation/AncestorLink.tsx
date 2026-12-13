'use client';

import { usePathname } from 'next/navigation';

import type { NavigationItemAsProps } from '@dy/react';

import { ViewLink } from './ViewLink';

/**
 * The archive's link. Articles lives at `/writing`, an ancestor of every
 * other view's path, so Navigation would mark it current beside Books
 * (writing D4). This keeps the mark only on the archive's own pages. It's
 * the same component on every view, so the link isn't replaced and keeps
 * focus (D8). TODO: replace it with an exact-match option once
 * `/spec navigation` adds one.
 */
export const AncestorLink = function AncestorLink({
  'aria-current': ariaCurrent,
  href,
  ...htmlAttributes
}: NavigationItemAsProps) {
  const pathname = usePathname();
  const isArchive = pathname === href || pathname.startsWith(`${href}/page/`);

  return (
    <ViewLink
      {...htmlAttributes}
      aria-current={isArchive ? ariaCurrent : undefined}
      href={href}
    />
  );
};
