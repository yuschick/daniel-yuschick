import {
  eventLabels,
  slidesLinkName,
  watchLinkName,
} from '@portfolio-content/events';
import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { DownloadIcon, YoutubeIcon } from '@dy/icons/react';
import { Anchor, Typography } from '@dy/react';

import styles from './EventRow.module.css';
import type { EventRowProps } from './EventRow.types';

/**
 * One past appearance: the event, its date and place, the talk's title, and
 * its Watch and Slides links, each only when its data exists (speaking D4,
 * D14). It renders its own `<li>`, so RecentEvents' list announces the count
 * (home-sections D3). The event's name is text, not a heading (D4).
 *
 * The row becomes a column once its container is too narrow for the event,
 * the title and the links side by side (D4).
 */
export const EventRow = function EventRow({ appearance, talk }: EventRowProps) {
  const { date, event, slides, videoHref } = appearance;
  const hasLinks = Boolean(slides) || Boolean(videoHref);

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
            {videoHref && (
              <Anchor
                aria-label={watchLinkName({
                  event: event.name,
                  talk: talk.title,
                })}
                as={Link}
                href={videoHref}
                iconLeading={YoutubeIcon}
                intent="subtle"
                size="s"
                variant="outlined"
              >
                {eventLabels.watch}
              </Anchor>
            )}
            {slides && (
              <Anchor
                aria-label={slidesLinkName({
                  event: event.name,
                  size: slides.size,
                  talk: talk.title,
                })}
                as={Link}
                download
                href={slides.href}
                iconLeading={DownloadIcon}
                intent="subtle"
                size="s"
                variant="outlined"
              >
                {eventLabels.slides}
              </Anchor>
            )}
          </div>
        )}
      </div>
    </li>
  );
};
