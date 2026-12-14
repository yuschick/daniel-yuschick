import { BrandMark } from '@portfolio-patterns/BrandMark';
import { cx } from '@portfolio-utils/cx';

import styles from './PageMain.module.css';
import type { PageMainProps } from './PageMain.types';

/**
 * The band and brand mark of every page but Home: the content of the root
 * layout's `main`, not a second one, so no page places the mark itself
 * (speaking D8). The mark sits at the block-end, inline-end corner of the
 * page's content, unless the page brings a backdrop of its own (not-found D3).
 */
export const PageMain = function PageMain({
  backdrop,
  children,
  colorScheme,
}: PageMainProps) {
  return (
    // base.css stretches main's row to this band, so the mark sits at main's end
    <div
      className={styles['page-main']}
      data-color-scheme={colorScheme}
      data-page-main=""
    >
      {backdrop ?? (
        <div aria-hidden="true" className={styles.mark}>
          <BrandMark />
        </div>
      )}
      <div className={cx('page-grid', styles.content)}>{children}</div>
    </div>
  );
};
