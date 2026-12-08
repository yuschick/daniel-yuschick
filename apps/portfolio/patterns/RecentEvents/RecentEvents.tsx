import { labels } from '@portfolio-content/home';
import { EventRow } from '@portfolio-patterns/EventRow';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Heading } from '@dy/react';

import styles from './RecentEvents.module.css';
import type { RecentEventsProps } from './RecentEvents.types';

/**
 * The Speaking section's "Recently" panel: an `h3` (home-sections D4), its
 * "see all" link, and a list of the latest past appearances, one EventRow
 * each (D3, D12).
 */
export const RecentEvents = function RecentEvents({
  action,
  appearances,
}: RecentEventsProps) {
  return (
    <div className={cx('stack', styles['recent-events'])}>
      <div className={cx('cluster', styles.header)}>
        <Heading as="h3" intent="strong" size="m">
          {labels.recently}
        </Heading>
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
      </div>
      <ul className={styles.list} role="list">
        {appearances.map(({ appearance, talk }) => (
          <EventRow appearance={appearance} key={appearance.id} talk={talk} />
        ))}
      </ul>
    </div>
  );
};
