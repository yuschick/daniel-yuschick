import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './SpeakingStats.module.css';
import type { SpeakingStatsProps } from './SpeakingStats.types';

/**
 * The counts of where Daniel has spoken, derived from `events.ts` (speaking
 * D2). A list, so it announces its count; each item reads as one phrase,
 * "43 Talks". A count isn't a heading (A11Y-13), and the value comes first,
 * so it isn't a `<dl>`.
 */
export const SpeakingStats = function SpeakingStats({
  stats,
}: SpeakingStatsProps) {
  return (
    <ul className={cx('cluster', styles['speaking-stats'])} role="list">
      {stats.map(({ label, value }) => (
        <li className={cx('stack', styles.stat)} key={label}>
          {/* Display/l, which no Typography size offers yet: an exception to home-shell D1 (speaking D11) */}
          <span className={styles.value}>{value}</span>{' '}
          <Typography
            as="span"
            casing="uppercase"
            intent="brand"
            size="s"
            weight="strong"
          >
            {label}
          </Typography>
        </li>
      ))}
    </ul>
  );
};
