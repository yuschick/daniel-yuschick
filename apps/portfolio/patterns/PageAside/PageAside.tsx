import { cx } from '@portfolio-utils/cx';

import styles from './PageAside.module.css';
import type { PageAsideProps } from './PageAside.types';

/**
 * The aside beside a page's main column, the same on every page but Home:
 * it hugs its content behind an inline-start rule in the row, and takes a
 * block-start rule when the layout stacks (speaking D19). Its page's layout
 * stacks at the same container width, and it answers the same container.
 */
export const PageAside = function PageAside({
  children,
  isSticky = false,
  size,
}: PageAsideProps) {
  return (
    <div
      className={cx(styles['page-aside'], styles[`size-${size}`])}
      data-sticky={isSticky ? 'true' : undefined}
    >
      {children}
    </div>
  );
};
