import { cx } from '@portfolio-utils/cx';

import { Heading, Typography } from '@dy/react';

import styles from './ServiceItem.module.css';
import type { ServiceItemProps } from './ServiceItem.types';

/**
 * One way to work together: an accent bar beside the service's `h3` and its
 * description (home-sections, ServiceItem). Its list item comes from the page.
 */
export const ServiceItem = function ServiceItem({
  description,
  title,
}: ServiceItemProps) {
  return (
    <div className={styles.service}>
      <span aria-hidden="true" className={styles.accent} />
      <div className={cx('stack', styles.copy)}>
        <Heading as="h3" intent="strong" size="xs">
          {title}
        </Heading>
        <Typography size="m">{description}</Typography>
      </div>
    </div>
  );
};
