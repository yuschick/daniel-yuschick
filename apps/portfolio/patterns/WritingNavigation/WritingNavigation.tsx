'use client';

import { Link } from '@portfolio-patterns/Link';
import { usePathname } from 'next/navigation';

import { Navigation } from '@dy/react';

import { AncestorLink } from './AncestorLink';
import { useFragmentFocus } from './useFragmentFocus';
import styles from './WritingNavigation.module.css';
import type { WritingNavigationProps } from './WritingNavigation.types';

/**
 * Writing's views, Articles and Books, as links: each has its own URL, so
 * they aren't ARIA tabs (writing D3). It's a client island to read the path,
 * as SiteNavigation is, and to focus the list after paging (D7). Its links
 * are props, so the articles `content/writing.ts` imports stay on the server.
 */
export const WritingNavigation = function WritingNavigation({
  articles,
  books,
  label,
}: WritingNavigationProps) {
  const pathname = usePathname();
  useFragmentFocus({ pathname });

  const isBooks =
    pathname === books.href || pathname.startsWith(`${books.href}/`);

  return (
    <div className="full-bleed" data-leads-section="">
      <div className={styles.bar}>
        <Navigation aria-label={label} currentPath={pathname}>
          <Navigation.Item
            as={isBooks ? AncestorLink : Link}
            href={articles.href}
          >
            {articles.label}
          </Navigation.Item>
          <Navigation.Item as={Link} href={books.href}>
            {books.label}
          </Navigation.Item>
        </Navigation>
      </div>
    </div>
  );
};
