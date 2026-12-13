'use client';

import { site } from '@portfolio-content/site';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';

import { Logo } from '@dy/react';

import styles from './HomeLink.module.css';
import { useReturnsToTop } from './useReturnsToTop';

const HOME_HREF = '/';

/**
 * The header's Logo, linked to Home (home-shell, SiteHeader). Scrolling back
 * to the top of a page plays the Logo's animation, the site's easter egg
 * (D18). No Anchor variant fits a logo, so the link is Next's own (D1).
 */
export const HomeLink = function HomeLink() {
  const pathname = usePathname();
  const returnCount = useReturnsToTop();

  // Next doesn't scroll when the link leads to the page already open (D19).
  const handleNavigate = () => {
    if (pathname === HOME_HREF) {
      window.scrollTo({ top: 0 });
    }
  };

  // Each return is a new key, which is how Logo replays its animation.
  const animationProps = { isAnimated: returnCount > 0 };

  return (
    <NextLink
      aria-label={`${site.name}, home`}
      className={styles['home-link']}
      href={HOME_HREF}
      onNavigate={handleNavigate}
    >
      <span className={styles['full-lockup']}>
        <Logo key={returnCount} {...animationProps} lockup="full" size="s" />
      </span>
      <span className={styles['mark-lockup']}>
        <Logo key={returnCount} {...animationProps} lockup="mark" size="s" />
      </span>
    </NextLink>
  );
};
