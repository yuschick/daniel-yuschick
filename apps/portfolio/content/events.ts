import convergeStage from '@portfolio-assets/events/converge-2026.jpg';
import type { StaticImageData } from 'next/image';

/**
 * Every speaking appearance, in one place: Home and, later, the Speaking
 * page derive what they show from here (home-sections D12).
 */

/**
 * The stand-in for a link that doesn't exist yet. It's one constant, so a
 * search finds every filler before launch. The Link adapter treats `#` as a
 * fragment: a plain `<a>` with no icon.
 */
export const PLACEHOLDER_HREF = '#';

export interface Talk {
  /** The abstract, for the ticket. Optional until each talk has one (brain/speaking/talks.md). */
  summary?: string;
  title: string;
}

/** The catalog's roles, shown as written. */
export type AppearanceFormat = 'MC' | 'Talk' | 'Workshop';

export interface Appearance {
  /** An ISO 8601 date (D2). */
  date: string;
  event: { href: string; location: string; name: string };
  format: AppearanceFormat;
  id: string;
  /** A photo from this appearance, with its alt text (A11Y-08). */
  image?: { alt: string; src: StaticImageData };
  slidesHref?: string;
  talkId: TalkId;
  ticketsHref?: string;
  videoHref?: string;
}

export const talks = {
  'codebase-to-community': {
    title: 'Codebase to Community: Rebuilding Trust in Legacy Design Systems',
  },
  // Figma's title; the catalog has "Accessibility Adventures: Lost Secrets of Forced Colors Mode" (C4).
  'raiders-of-the-lost-colors': {
    title: 'Raiders of the Lost Colors: An Accessibility Adventure',
  },
  'the-shopping-dead': {
    summary:
      'How ARIA live regions work, and how to design status updates that assistive technology users can rely on.',
    title: "The Shopping Dead: A Zombie's Guide to Web Accessibility",
  },
} satisfies Record<string, Talk>;

export type TalkId = keyof typeof talks;

/** Newest first. */
export const appearances: Appearance[] = [
  {
    date: '2027-01-29',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'London, UK',
      name: 'NDC London',
    },
    format: 'Talk',
    id: 'ndc-london-2027',
    talkId: 'the-shopping-dead',
    ticketsHref: PLACEHOLDER_HREF,
  },
  {
    date: '2026-11-26',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Kesko Design System Monthly',
    },
    format: 'Talk',
    id: 'kesko-design-system-monthly-2026-11',
    slidesHref: PLACEHOLDER_HREF,
    talkId: 'codebase-to-community',
    videoHref: PLACEHOLDER_HREF,
  },
  {
    date: '2026-11-25',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2026-11',
    slidesHref: PLACEHOLDER_HREF,
    talkId: 'raiders-of-the-lost-colors',
    videoHref: PLACEHOLDER_HREF,
  },
  {
    date: '2026-11-12',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Tallinn, EE',
      name: 'TEDI Community Day',
    },
    format: 'Talk',
    id: 'tedi-community-day-2026',
    slidesHref: PLACEHOLDER_HREF,
    talkId: 'codebase-to-community',
    videoHref: PLACEHOLDER_HREF,
  },
  {
    date: '2026-10-22',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Newcastle, UK',
      name: 'Converge',
    },
    format: 'Talk',
    id: 'converge-2026',
    image: {
      alt: "Daniel Yuschick speaking on stage at Zeroheight's Converge conference in October 2026. He's on stage beneath a large screen that shows a slide that reads \"It's easier to build it ourselves.\"",
      src: convergeStage,
    },
    slidesHref: PLACEHOLDER_HREF,
    talkId: 'codebase-to-community',
    videoHref: PLACEHOLDER_HREF,
  },
];

/** An appearance with its talk, as the Speaking section renders it. */
export interface AppearanceWithTalk {
  appearance: Appearance;
  talk: Talk;
}

/** Milliseconds since the epoch for a date's UTC calendar day. */
function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Pairs an appearance with its talk. */
export function withTalk(appearance: Appearance): AppearanceWithTalk {
  return { appearance, talk: talks[appearance.talkId] };
}

export interface GetUpcomingOptions {
  /** The build date. */
  now: Date;
}

/**
 * The next appearance: the earliest on or after today's UTC day, so a talk
 * stays upcoming through its own day (D12).
 *
 * @returns The appearance, or `undefined` when nothing is booked.
 */
export function getUpcoming({
  now,
}: GetUpcomingOptions): Appearance | undefined {
  const today = utcDay(now);

  return appearances
    .filter((appearance) => utcDay(new Date(appearance.date)) >= today)
    .sort((first, second) => first.date.localeCompare(second.date))
    .at(0);
}

export interface GetRecentOptions {
  /** The most to return. */
  count: number;
  /** The build date. */
  now: Date;
}

/**
 * The latest past appearances: before today's UTC day, newest first (D12).
 *
 * @returns Up to `count` appearances.
 */
export function getRecent({ count, now }: GetRecentOptions): Appearance[] {
  const today = utcDay(now);

  return appearances
    .filter((appearance) => utcDay(new Date(appearance.date)) < today)
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, count);
}
