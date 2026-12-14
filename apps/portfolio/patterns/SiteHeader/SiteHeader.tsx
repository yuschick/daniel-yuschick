import { site } from '@portfolio-content/site';
import { HomeLink } from '@portfolio-patterns/HomeLink';
import { Link } from '@portfolio-patterns/Link';
import { SiteMenu } from '@portfolio-patterns/SiteMenu';
import { SiteNavigation } from '@portfolio-patterns/SiteNavigation';
import { ThemeToggle } from '@portfolio-patterns/ThemeToggle';
import { cx } from '@portfolio-utils/cx';

import { Anchor } from '@dy/react';

import styles from './SiteHeader.module.css';

/**
 * The banner: the Logo home link, the primary navigation, the theme toggle and
 * the call to action. The navigation and the call to action collapse into a
 * menu when the row no longer fits its container (home-shell, SiteHeader). A
 * Server Component: only HomeLink, SiteNavigation, ThemeToggle and SiteMenu
 * run on the client (D9).
 */
export const SiteHeader = function SiteHeader() {
  return (
    <header className={cx('page-grid', styles.header)}>
      <div className={cx('cluster', styles.content)}>
        <HomeLink />
        <div className={cx('cluster', styles.actions)}>
          <div className={styles.wide}>
            <SiteNavigation />
          </div>
          {/* One toggle at every width: beside the CTA, or beside the menu */}
          <div className={cx('cluster', styles.controls)}>
            <ThemeToggle />
            <div className={styles.wide}>
              <Anchor
                as={Link}
                href={site.cta.href}
                intent="brand"
                size="s"
                variant="filled"
              >
                {site.cta.label}
              </Anchor>
            </div>
            <div className={styles.narrow}>
              <SiteMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
