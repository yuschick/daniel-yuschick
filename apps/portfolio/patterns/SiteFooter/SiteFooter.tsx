import { site } from '@portfolio-content/site';
import { isOtherSite, Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowUpRightIcon } from '@dy/icons/react';
import { Anchor, Logo, Typography } from '@dy/react';

import styles from './SiteFooter.module.css';

/** The year the site was built, read once when the module loads. */
const BUILD_YEAR = new Date().getFullYear();

/**
 * The contentinfo landmark: the brand mark, the quote, the footer links and
 * the copyright (home-shell SiteFooter).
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
            <nav aria-label="Footer">
              <ul className={cx('cluster', styles.links)} role="list">
                {site.footer.links.map((link) => (
                  <li key={link.href}>
                    <Anchor
                      as={Link}
                      href={link.href}
                      // Intentionally `undefined` for this site's links: only another site gets the arrow (D10).
                      iconTrailing={
                        isOtherSite(link.href) ? ArrowUpRightIcon : undefined
                      }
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
            <Typography intent="subtle" size="s">
              © {BUILD_YEAR} {site.name}
            </Typography>
          </div>
        </div>
      </div>
    </footer>
  );
};
