'use client';

import { site } from '@portfolio-content/site';
import { Link } from '@portfolio-patterns/Link';
import { usePathname } from 'next/navigation';

import { Navigation } from '@dy/react';

/**
 * The primary navigation: one item per route in `site.navigation`. It's a
 * client island only to read the URL, so `aria-current` comes from the path
 * and is already in the server HTML (home-shell D9). Inside a popover,
 * Navigation stacks itself.
 */
export const SiteNavigation = function SiteNavigation() {
  const pathname = usePathname();

  return (
    <Navigation aria-label="Primary" currentPath={pathname}>
      {site.navigation.map((route) => (
        <Navigation.Item as={Link} href={route.href} key={route.href}>
          {route.label}
        </Navigation.Item>
      ))}
    </Navigation>
  );
};
