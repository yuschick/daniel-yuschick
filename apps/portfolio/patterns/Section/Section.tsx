import { BrandMark } from '@portfolio-patterns/BrandMark';
import { SectionHeader } from '@portfolio-patterns/SectionHeader';
import { cx } from '@portfolio-utils/cx';

import styles from './Section.module.css';
import type { SectionProps } from './Section.types';

/**
 * The band a content section sits in: a full-bleed `<section>` labelled by
 * its own `h2`, with one block rhythm for every section (home-shell D13). It
 * renders its SectionHeader from its own props, so the heading's id and the
 * section's `aria-labelledby` can't drift, and an inverse header on a brand
 * fill (D16). On a brand fill it renders the BrandMark behind its content
 * (home-sections D11).
 */
export const Section = function Section({
  action,
  background = 'default',
  children,
  description,
  hasDivider = false,
  id,
  isFocusTarget = false,
  title,
}: SectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={cx(
        'full-bleed',
        styles.section,
        styles[`background-${background}`],
      )}
      data-has-divider={hasDivider}
    >
      {background === 'brand' && (
        <div aria-hidden="true" className={styles.decoration}>
          <BrandMark />
        </div>
      )}
      <div className={cx('stack', styles.content)}>
        <SectionHeader
          action={action}
          description={description}
          id={id}
          isFocusTarget={isFocusTarget}
          isInverse={background === 'brand'}
          title={title}
        />
        {children}
      </div>
    </section>
  );
};
