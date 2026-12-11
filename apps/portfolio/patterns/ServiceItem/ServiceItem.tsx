import { cx } from '@portfolio-utils/cx';

import { Heading, Typography } from '@dy/react';

import styles from './ServiceItem.module.css';
import type { ServiceItemProps } from './ServiceItem.types';

/**
 * One way to work together: the service's `h3`, a small uppercase title, over
 * its description (home-sections, ServiceItem). Its list item, and the slant
 * between items, come from ServiceList.
 */
export const ServiceItem = function ServiceItem({
  description,
  title,
}: ServiceItemProps) {
  return (
    <div className={cx('stack', styles.service)}>
      <Heading as="h3" intent="strong" size="2xs">
        {title}
      </Heading>
      <Typography size="m">{description}</Typography>
    </div>
  );
};
