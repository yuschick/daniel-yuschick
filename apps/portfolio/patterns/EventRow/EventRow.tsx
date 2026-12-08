import { labels } from '@portfolio-content/home';
import { Link, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { Anchor, Typography } from '@dy/react';

import styles from './EventRow.module.css';
import type { EventRowProps } from './EventRow.types';

/**
 * One past appearance in "Recently": the event, its date and place, the
 * talk's title, and its slides and video. It renders its own `<li>`, so
 * RecentEvents' list announces the count (home-sections D3). The event's name
 * is text, not a heading (D4).
 *
 * The row becomes a column once its container is too narrow for the event,
 * the title and the links side by side (D4).
 */
export const EventRow = function EventRow({ appearance, talk }: EventRowProps) {
  const { date, event, slidesHref, videoHref } = appearance;
  const hasLinks = Boolean(slidesHref) || Boolean(videoHref);
  // The same talk is given at several events, so the event makes the name unique
  const context = `${talk.title}, ${event.name}`;

  return (
    <li className={styles['event-row']}>
      <div className={styles.row}>
        <div className={cx('stack', styles.event)}>
          <Typography intent="strong" size="l" weight="strong">
            {event.name}
          </Typography>
          <Typography intent="subtle" size="s">
            <Typography as="time" dateTime={date} intent="subtle" size="s">
              {formatDate({ iso: date, style: 'medium' })}
            </Typography>{' '}
            · {event.location}
          </Typography>
        </div>
        <div className={styles.title}>
          <Typography size="l">{talk.title}</Typography>
        </div>
        {hasLinks && (
          <div className={cx('cluster', styles.links)}>
            {slidesHref && (
              <Anchor
                as={Link}
                aria-label={linkName({ context, label: labels.slides })}
                href={slidesHref}
                intent="brand"
                variant="inline"
              >
                {labels.slides}
              </Anchor>
            )}
            {videoHref && (
              <Anchor
                as={Link}
                aria-label={linkName({ context, label: labels.video })}
                href={videoHref}
                intent="brand"
                variant="inline"
              >
                {labels.video}
              </Anchor>
            )}
          </div>
        )}
      </div>
    </li>
  );
};
