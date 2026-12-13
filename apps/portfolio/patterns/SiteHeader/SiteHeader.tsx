import { site } from '@portfolio-content/site';
import { HomeLink } from '@portfolio-patterns/HomeLink';
import { Link } from '@portfolio-patterns/Link';
import { SiteMenu } from '@portfolio-patterns/SiteMenu';
import { SiteNavigation } from '@portfolio-patterns/SiteNavigation';
import { cx } from '@portfolio-utils/cx';

import { Anchor } from '@dy/react';

import styles from './SiteHeader.module.css';

/**
 * The banner: the Logo home link, the primary navigation and the call to
 * action, which collapse into a menu when the row no longer fits its
 * container (home-shell, SiteHeader). A Server Component: only HomeLink,
 * SiteNavigation and SiteMenu run on the client (D9).
 */
export const SiteHeader = function SiteHeader() {
  return (
    <header className={cx('page-grid', styles.header)}>
      <div className={cx('cluster', styles.content)}>
        <HomeLink />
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
