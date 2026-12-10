import { site } from '@portfolio-content/site';
import { SiteFooterLinks } from '@portfolio-patterns/SiteFooterLinks';
import { cx } from '@portfolio-utils/cx';

import { Logo, Typography } from '@dy/react';

import styles from './SiteFooter.module.css';

/** The year the site was built, read once when the module loads. */
const BUILD_YEAR = new Date().getFullYear();

/**
 * The contentinfo landmark: the brand mark, the quote, the footer links and
 * the copyright (home-shell SiteFooter). The links are a client island that
 * marks the current page (accessibility D6), so the footer stays a Server
 * Component.
 */
export const SiteFooter = function SiteFooter() {
  return (
    <footer className={cx('page-grid', styles.footer)}>
      <div className={styles.content}>
        <div className={cx('cluster', styles.row)}>
          <div className={cx('cluster', styles.brand)}>
            {/* Decorative: the copyright carries the name. */}
            <span aria-hidden="true">
              <Logo lockup="mark" size="m" />
            </span>
            <Typography intent="subtle" size="s">
              {site.footer.quote}
            </Typography>
          </div>
          {/* Figma's "Footer links": the links and the copyright share one group */}
          <div className={cx('cluster', styles.end)}>
            <SiteFooterLinks />
            <Typography intent="subtle" size="s">
              © {BUILD_YEAR} {site.name}
            </Typography>
          </div>
        </div>
      </div>
    </footer>
  );
};
