import { cx } from '@portfolio-utils/cx';

import styles from './PageLayout.module.css';
import type { PageLayoutProps } from './PageLayout.types';

/**
 * The first band of every page but Home: a main column, alone or beside its
 * asides, which follow it once the layout stacks, in one DOM order (A11Y-06,
 * case-study D3). It owns the band's padding, the container its content
 * answers to, the columns and the space between blocks, so a page brings only
 * content. PageMain paints the BrandMark behind it. It isn't a Section, so it
 * has no `h2` header of its own.
 */
export const PageLayout = function PageLayout({
  aside,
  asideSize,
  children,
  isAsideOverflowing = false,
  mainSize,
}: PageLayoutProps) {
  return (
    <div className={cx('full-bleed', styles['page-layout'])}>
      <div
        className={styles.frame}
        data-aside-overflowing={isAsideOverflowing ? 'true' : undefined}
      >
        <div
          className={cx(
            styles.layout,
            styles[`main-size-${mainSize}`],
            asideSize !== undefined && styles[`aside-size-${asideSize}`],
          )}
        >
          <div className={cx('stack', styles.main)}>{children}</div>
          {aside !== undefined && <div className={styles.aside}>{aside}</div>}
        </div>
      </div>
    </div>
  );
};
