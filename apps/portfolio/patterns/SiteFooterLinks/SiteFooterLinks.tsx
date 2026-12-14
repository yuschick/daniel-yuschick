'use client';

import { site } from '@portfolio-content/site';
import { isCurrentPage, Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { usePathname } from 'next/navigation';

import { Anchor } from '@dy/react';

import styles from './SiteFooterLinks.module.css';

/**
 * The footer's links, with the current page's marked by `aria-current` and a
 * bar (accessibility D6, D7). It's a client island only to read the URL, as
 * SiteNavigation is, so `aria-current` is already in the server HTML.
 */
export const SiteFooterLinks = function SiteFooterLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Footer">
      <ul className={cx('cluster', styles.links)} role="list">
        {site.footer.links.map((link) => (
          <li className={styles.item} key={link.href}>
            <Anchor
              aria-current={
                isCurrentPage({ href: link.href, pathname })
                  ? 'page'
                  : undefined
              }
              as={Link}
              href={link.href}
              iconTrailing={linkIcon({ href: link.href })}
              intent="subtle"
              size="s"
              variant="ghost"
            >
              {link.label}
            </Anchor>
          </li>
        ))}
      </ul>
    </nav>
  );
};
