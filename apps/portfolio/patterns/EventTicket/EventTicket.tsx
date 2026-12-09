import { eventLabels, visitLinkName } from '@portfolio-content/events';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Heading, Typography } from '@dy/react';

import styles from './EventTicket.module.css';
import type { EventTicketProps } from './EventTicket.types';

/**
 * An upcoming talk, as a ticket, for Home and Speaking: a date stub, the
 * event and talk, and its links. Its cells sit in a row, and stack once the
 * ticket's container is too narrow for them (home-shell D4, speaking D13).
 * Each link renders only when its href exists, and with neither the actions
 * cell is left out (D4).
 *
 * The stub is one `<time>` holding the day and the month, so the date is
 * read once (home-sections D7).
 */
export const EventTicket = function EventTicket({
  appearance,
  talk,
}: EventTicketProps) {
  const { date, event, format, ticketsHref } = appearance;
  const hasLinks = Boolean(ticketsHref) || Boolean(event.href);

  return (
    <div className={styles['event-ticket']}>
      <div className={styles.ticket}>
        <time className={cx('stack', styles.cell, styles.date)} dateTime={date}>
          {/*
           * Figma's display/l, which no component offers outside a heading:
           * a pattern-owned span, the one exception to home-shell D1 until
           * Typography gains display sizes (Token gaps 2). A figure, not a
           * heading (D4).
           */}
          <span className={styles.day}>
            {formatDate({ iso: date, style: 'day' })}
          </span>
          <Typography
            as="span"
            casing="uppercase"
            intent="brand"
            size="m"
            weight="strong"
          >
            {formatDate({ iso: date, style: 'monthYear' })}
          </Typography>
        </time>
        <div className={cx('stack', styles.cell, styles.event)}>
          <Typography
            casing="uppercase"
            intent="subtle"
            size="s"
            weight="strong"
          >
            {event.name} · {event.location} · {format}
          </Typography>
          <Heading as="h3" intent="strong" size="s">
            {talk.title}
          </Heading>
          {talk.summary && <Typography size="m">{talk.summary}</Typography>}
        </div>
        {hasLinks && (
          <div className={cx('stack', styles.cell, styles.actions)}>
            {ticketsHref && (
              <Anchor
                aria-label={linkName({
                  context: event.name,
                  label: eventLabels.getTickets,
                })}
                as={Link}
                href={ticketsHref}
                iconTrailing={linkIcon({
                  href: ticketsHref,
                  icon: ArrowRightIcon,
                })}
                intent="brand"
                size="m"
                variant="outlined"
              >
                {eventLabels.getTickets}
              </Anchor>
            )}
            {event.href && (
              <Anchor
                aria-label={visitLinkName({ event: event.name })}
                as={Link}
                href={event.href}
                iconTrailing={linkIcon({
                  href: event.href,
                  icon: ArrowRightIcon,
                })}
                intent="subtle"
                variant="inline"
              >
                {eventLabels.visit}
              </Anchor>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
