import type { Service } from '@portfolio-patterns/ServiceItem';

export interface ServiceListProps {
  /** The services or topics, in order, each a ServiceItem. */
  services: readonly Service[];
}
