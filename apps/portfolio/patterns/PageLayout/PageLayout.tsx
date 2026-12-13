import { cx } from '@portfolio-utils/cx';

import styles from './PageLayout.module.css';
import type { PageLayoutProps } from './PageLayout.types';

/**
 * The first band of every page but Home: a main column, alone or beside its
 * asides, which follow it once the layout stacks, in one DOM order (A11Y-06,
 * case-study D3). With a body, the aside runs beside that too, and goes once
 * the layout stacks (article D9). It owns the band's padding, the container its content
 * answers to, the columns and the space between blocks, so a page brings only
 * content. PageMain paints the BrandMark behind it. It isn't a Section, so it
 * has no `h2` header of its own.
 */
export const PageLayout = function PageLayout({
  aside,
  asideSize,
  body,
  children,
  leadsSection = false,
  mainSize,
}: PageLayoutProps) {
  return (
    <div
      className={cx('full-bleed', styles['page-layout'])}
      data-leads-section={leadsSection ? 'true' : undefined}
    >
      <div className={styles.frame}>
        <div
          className={cx(
            styles.layout,
            styles[`main-size-${mainSize}`],
            body !== undefined && styles['with-body'],
            asideSize !== undefined && styles[`aside-size-${asideSize}`],
          )}
        >
          <div className={cx('stack', styles.main)}>{children}</div>
          {aside !== undefined && <div className={styles.aside}>{aside}</div>}
          {body !== undefined && <div className={styles.body}>{body}</div>}
        </div>
      </div>
    </div>
  );
};
