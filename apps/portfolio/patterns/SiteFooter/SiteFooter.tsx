import { site } from '@portfolio-content/site';
import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowUpRightIcon } from '@dy/icons/react';
import { Anchor, Logo, Typography } from '@dy/react';

import styles from './SiteFooter.module.css';

/** A scheme (`https:`) or a protocol-relative `//host`. */
const ABSOLUTE_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/**
 * Tells whether a link leaves for another site, which gets a trailing arrow.
 * A `mailto:` opens the mail client instead, so it gets none (D10).
 *
 * @param href - The link's destination.
 * @returns `true` for another site.
 */
function isOtherSite(href: string): boolean {
  return ABSOLUTE_URL.test(href) && !href.startsWith('mailto:');
}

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
    </footer>
  );
};
