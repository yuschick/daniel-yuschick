import {
  type AppearanceWithTalk,
  eventLabels,
} from '@portfolio-content/events';
import { formatDate } from '@portfolio-utils/formatDate';

import { heading } from './heading';
import { linkList } from './linkList';
import { paragraph } from './paragraph';

/**
 * The event blocks Home's and Speaking's twins share, so both render events
 * one way (speaking D17, FS-05).
 */

export interface TicketBlocksOptions {
  upcoming: AppearanceWithTalk;
}

/**
 * An upcoming talk, as its ticket reads: its title, event line, date,
 * summary and links (home-sections D9).
 *
 * @returns The blocks, the title as a `###`.
 */
export function ticketBlocks({ upcoming }: TicketBlocksOptions): string[] {
  const { appearance, talk } = upcoming;

  return [
    heading({ level: 3, text: talk.title }),
    paragraph({
      text: `${appearance.event.name} · ${appearance.event.location} · ${appearance.format}`,
    }),
    paragraph({ text: formatDate({ iso: appearance.date, style: 'medium' }) }),
    ...(talk.summary === undefined ? [] : [paragraph({ text: talk.summary })]),
    linkList({
      links: [
        { href: appearance.ticketsHref, label: eventLabels.getTickets },
        { href: appearance.event.href, label: eventLabels.visit },
      ],
    }),
  ].filter((block) => block !== '');
}

export interface EventRowOptions {
  recent: AppearanceWithTalk;
}

/**
 * One past appearance: `event (date · location): title`, then its links
 * (home-sections D9).
 *
 * @returns The row, for one list item.
 */
export function eventRow({ recent }: EventRowOptions): string {
  const { appearance, talk } = recent;
  const date = formatDate({ iso: appearance.date, style: 'medium' });
  const links = linkList({
    links: [
      { href: appearance.videoHref, label: eventLabels.watch },
      { href: appearance.slides?.href, label: eventLabels.slides },
    ],
  });
  const text = paragraph({
    text: `${appearance.event.name} (${date} · ${appearance.event.location}): ${talk.title}`,
  });

  return links === '' ? text : `${text}\n${links}`;
}
