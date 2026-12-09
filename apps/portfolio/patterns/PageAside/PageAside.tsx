import { SectionHeader } from '@portfolio-patterns/SectionHeader';
import { cx } from '@portfolio-utils/cx';

import styles from './PageAside.module.css';
import type { PageAsideProps } from './PageAside.types';

/**
 * The aside beside a page's main column, the same on every page but Home:
 * a region named by its `h2`, with SectionHeader's title, accent rule and
 * description, then the page's content (speaking D19). It's a `<section>`,
 * not an `<aside>`, since a complementary landmark can't sit inside `main`
 * (about D7). It hugs its content behind an inline-start rule in the row, and
 * takes a block-start rule when the layout stacks. Its page's layout stacks
 * at the same container width, and it answers the same container.
 */
export const PageAside = function PageAside({
  children,
  description,
  id,
  isSticky = false,
  size,
  title,
}: PageAsideProps) {
  return (
    <section
      aria-labelledby={id}
      className={cx('stack', styles['page-aside'], styles[`size-${size}`])}
      data-sticky={isSticky ? 'true' : undefined}
    >
      <SectionHeader description={description} id={id} title={title} />
      {children}
    </section>
  );
};
