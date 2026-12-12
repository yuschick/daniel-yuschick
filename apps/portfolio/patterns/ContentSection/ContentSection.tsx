import { SectionHeader } from '@portfolio-patterns/SectionHeader';
import { cx } from '@portfolio-utils/cx';

import styles from './ContentSection.module.css';
import type { ContentSectionProps } from './ContentSection.types';

/**
 * A section inside a page's main column: a region named by its `h2`, with
 * SectionHeader's title block, then its content (case-study D3). Section is
 * its full-bleed counterpart, and PageAside the one beside the column.
 */
export const ContentSection = function ContentSection({
  children,
  description,
  id,
  title,
}: ContentSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={cx('stack', styles['content-section'])}
    >
      <SectionHeader description={description} id={id} title={title} />
      {children}
    </section>
  );
};
