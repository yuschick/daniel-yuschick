import { RecentEvents } from '@portfolio-patterns/RecentEvents';
import { cx } from '@portfolio-utils/cx';

import styles from './PastEvents.module.css';
import type { PastEventsProps } from './PastEvents.types';

/**
 * The Past events Section's content: one panel per year, newest first, each
 * titled with its year and no action (speaking D15).
 */
export const PastEvents = function PastEvents({ years }: PastEventsProps) {
  return (
    <div className={cx('stack', styles['past-events'])}>
      {years.map(({ appearances, year }) => (
        <RecentEvents
          appearances={appearances}
          key={year}
          title={String(year)}
        />
      ))}
    </div>
  );
};
