import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './BulletList.module.css';
import type { BulletListProps } from './BulletList.types';

/**
 * A list of plain-text points with brand bullets, such as a case study's key
 * points (work D7). The markers are the list's own, so it keeps its list
 * semantics in every browser.
 */
export const BulletList = function BulletList({ items }: BulletListProps) {
  return (
    <ul className={cx('stack', styles['bullet-list'])}>
      {items.map((item) => (
        <li key={item}>
          {/* Typography renders no `li`, so it's a span inside one */}
          <Typography as="span" size="m">
            {item}
          </Typography>
        </li>
      ))}
    </ul>
  );
};
