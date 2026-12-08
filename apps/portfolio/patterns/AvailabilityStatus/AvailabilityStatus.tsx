import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './AvailabilityStatus.module.css';
import type { AvailabilityStatusProps } from './AvailabilityStatus.types';

/**
 * A status dot and one line of text. The dot is decoration: the text says the
 * status, so the colour carries no meaning on its own (A11Y-08).
 */
export const AvailabilityStatus = function AvailabilityStatus({
  label,
}: AvailabilityStatusProps) {
  return (
    <div className={cx('cluster', styles['availability-status'])}>
      <span aria-hidden="true" className={styles.dot} />
      <Typography casing="uppercase" size="s" weight="strong">
        {label}
      </Typography>
    </div>
  );
};
