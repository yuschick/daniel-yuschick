import { ServiceItem } from '@portfolio-patterns/ServiceItem';

import styles from './ServiceList.module.css';
import type { ServiceListProps } from './ServiceList.types';

/**
 * Services or topics in a list, so a screen reader announces how many there
 * are, divided by the slanted accent (home-sections, ServiceList). A row where
 * three fit, a column otherwise. The slants are CSS decoration, never content.
 */
export const ServiceList = function ServiceList({
  services,
}: ServiceListProps) {
  return (
    <div className={styles['service-list']}>
      <ul className={styles.list} role="list">
        {services.map((service) => (
          <li className={styles.item} key={service.title}>
            <ServiceItem {...service} />
          </li>
        ))}
      </ul>
    </div>
  );
};
