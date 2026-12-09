import { EventTicket } from '@portfolio-patterns/EventTicket';
import { cx } from '@portfolio-utils/cx';

import styles from './UpcomingEvents.module.css';
import type { UpcomingEventsProps } from './UpcomingEvents.types';

/**
 * The Upcoming Section's content: one ticket bare, or two or more as a list
 * that announces its count (speaking D13, home-sections D3).
 */
export const UpcomingEvents = function UpcomingEvents({
  appearances,
}: UpcomingEventsProps) {
  const [only] = appearances;

  if (appearances.length === 1 && only) {
    return <EventTicket appearance={only.appearance} talk={only.talk} />;
  }

  return (
    <ul className={cx('stack', styles['upcoming-events'])} role="list">
      {appearances.map(({ appearance, talk }) => (
        <li key={appearance.id}>
          <EventTicket appearance={appearance} talk={talk} />
        </li>
      ))}
    </ul>
  );
};
