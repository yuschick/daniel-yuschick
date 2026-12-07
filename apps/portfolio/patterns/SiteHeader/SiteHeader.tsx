import { site } from '@portfolio-content/site';
import { Link } from '@portfolio-patterns/Link';
import { SiteMenu } from '@portfolio-patterns/SiteMenu';
import { SiteNavigation } from '@portfolio-patterns/SiteNavigation';
import { cx } from '@portfolio-utils/cx';
import NextLink from 'next/link';

import { Anchor, Logo } from '@dy/react';

import styles from './SiteHeader.module.css';

/**
 * The banner: the Logo home link, the primary navigation and the call to
 * action, which collapse into a menu when the row no longer fits its
 * container (home-shell, SiteHeader). A Server Component: only
 * SiteNavigation and SiteMenu run on the client (D9).
 */
export const SiteHeader = function SiteHeader() {
  return (
    <header className={cx('page-grid', styles.header)}>
      <div className={cx('cluster', styles.content)}>
        {/* No Anchor variant fits a logo, so the home link is Next's own (D1). */}
        <NextLink
          aria-label={`${site.name}, home`}
          className={styles.home}
          href="/"
        >
          <span className={styles['full-lockup']}>
            <Logo lockup="full" size="s" />
          </span>
          <span className={styles['mark-lockup']}>
            <Logo lockup="mark" size="s" />
          </span>
        </NextLink>
        <div className={cx('cluster', styles.actions)}>
          <SiteNavigation />
          <Anchor
            as={Link}
            href={site.cta.href}
            intent="brand"
            size="s"
            variant="filled"
          >
            {site.cta.label}
          </Anchor>
          {/* Reserved: a future theme toggle sits here, beside the CTA. */}
        </div>
        <div className={styles.menu}>
          <SiteMenu />
        </div>
      </div>
    </header>
  );
};
