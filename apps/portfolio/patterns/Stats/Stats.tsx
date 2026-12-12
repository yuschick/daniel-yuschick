import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Icon, Typography } from '@dy/react';

import styles from './Stats.module.css';
import type { StatsProps } from './Stats.types';

/**
 * Figures and their labels: Speaking's counts (speaking D2) and a case
 * study's outcomes (case-study D8). A list, so it announces its count; each
 * item reads as one phrase, "43 Talks" or "1 to 3 Platforms". A figure isn't
 * a heading (A11Y-13), and the value comes first, so it isn't a `<dl>`.
 */
export const Stats = function Stats({
  isInverse = false,
  isStretched = false,
  stats,
}: StatsProps) {
  return (
    <ul
      className={cx(isStretched ? 'switcher' : 'cluster', styles.stats)}
      role="list"
    >
      {stats.map(({ from, label, value }) => (
        <li className={cx('stack', styles.stat)} key={label}>
          {/* Display/l, which no Typography size offers yet: an exception to home-shell D1 (speaking D11) */}
          <span className={styles.value}>
            {from !== undefined && (
              <>
                {from}
                <span aria-hidden="true" className={styles.arrow}>
                  <Icon icon={ArrowRightIcon} size="inherit" />
                </span>
                <span className={styles['visually-hidden']}> to </span>
              </>
            )}
            {value}
          </span>{' '}
          <Typography
            as="span"
            casing="uppercase"
            intent={isInverse ? 'strong' : 'brand'}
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
