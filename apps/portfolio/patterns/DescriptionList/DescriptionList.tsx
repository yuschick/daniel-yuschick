import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './DescriptionList.module.css';
import type { DescriptionListProps } from './DescriptionList.types';

/**
 * Terms over their descriptions, such as a case study's "At a glance" facts
 * or Daniel's profiles: the one place the asides' content headings get their
 * type and spacing (case-study D6). It brings no header or region of its own.
 */
export const DescriptionList = function DescriptionList({
  items,
}: DescriptionListProps) {
  return (
    <dl className={cx('stack', styles['description-list'])}>
      {items.map(({ description, term }) => (
        <div className={cx('stack', styles.row)} key={term}>
          {/* Display/2xs, which no Typography size offers yet: an exception to home-shell D1 (case-study D6) */}
          <dt className={styles.term}>{term}</dt>
          <Typography as="dd" size="m">
            {description}
          </Typography>
        </div>
      ))}
    </dl>
  );
};
