import { cx } from '@portfolio-utils/cx';

import styles from './PageWithAside.module.css';
import type { PageWithAsideProps } from './PageWithAside.types';

/**
 * A page's content band with a wide main column beside a `PageAside size="s"`,
 * or above it once the layout stacks, in one DOM order (media-kit D2,
 * case-study D3). PageMain paints the BrandMark behind it. Media kit and every
 * case study share it.
 */
export const PageWithAside = function PageWithAside({
  aside,
  children,
}: PageWithAsideProps) {
  return (
    <div className={cx('full-bleed', styles['page-with-aside'])}>
      <div className={styles.frame}>
        <div className={styles.layout}>
          <div className={cx('stack', styles.main)}>{children}</div>
          {aside}
        </div>
      </div>
    </div>
  );
};
