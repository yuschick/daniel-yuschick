import { EventRow } from '@portfolio-patterns/EventRow';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Heading } from '@dy/react';

import styles from './RecentEvents.module.css';
import type { RecentEventsProps } from './RecentEvents.types';

/**
 * A panel of past appearances: an `h3` (home-sections D4), an optional "see
 * all" link, and a list of the appearances, one EventRow each. Home's
 * "Recently" and each year of Speaking's Past events are this panel
 * (speaking D15).
 */
export const RecentEvents = function RecentEvents({
  action,
  appearances,
  title,
}: RecentEventsProps) {
  return (
    <div className={cx('stack', styles['recent-events'])}>
      <div className={cx('cluster', styles.header)}>
        <Heading as="h3" intent="strong" size="m">
          {title}
        </Heading>
        {action && (
          <Anchor
            as={Link}
            href={action.href}
            iconTrailing={linkIcon({ href: action.href, icon: ArrowRightIcon })}
            intent="strong"
            size="m"
            variant="ghost"
          >
            {action.label}
          </Anchor>
        )}
      </div>
      <ul className={styles.list} role="list">
        {appearances.map(({ appearance, talk }) => (
          <EventRow appearance={appearance} key={appearance.id} talk={talk} />
        ))}
      </ul>
    </div>
  );
};
