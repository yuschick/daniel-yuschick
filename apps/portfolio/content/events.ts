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
  'approach-with-care': {
    title: 'Approach With Care - Making Digital Accessibility Feel Natural',
  },
  'beyond-javascript': {
    title: 'Beyond JavaScript - Building UIs With Modern HTML & CSS',
  },
  'building-better-components': {
    title:
      'Building Better Components — A Journey to a More Resilient Frontend',
  },
  'codebase-to-community': {
    title: 'Codebase to Community: Rebuilding Trust in Legacy Design Systems',
  },
  'conference-mc': {
    title: 'Conference MC',
  },
  handoff: {
    title: 'Handoff: Tips for Documentation, Accessibility and Collaboration',
  },
  'keys-to-an-accessibility-mindset': {
    title: 'The Keys to an Accessibility Mindset',
  },
  'lift-off-hand-off': {
    title:
      'Lift Off! Hand Off! Design Systems Bridging Time And Space (And Species?)',
  },
  'navigating-a-tough-job-market': {
    title: 'Navigating a Tough Job Market: Lessons from Experience',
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
    videoHref: 'https://youtu.be/yzUrVxONOGs',
  },
  {
    date: '2026-10-07',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Amsterdam, NL',
      name: 'Frontmania',
    },
    format: 'Talk',
    id: 'frontmania-2026-codebase-to-community',
    talkId: 'codebase-to-community',
  },
  {
    date: '2026-10-07',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Amsterdam, NL',
      name: 'Frontmania',
    },
    format: 'Talk',
    id: 'frontmania-2026-the-shopping-dead',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2026-09-17',
    event: { href: PLACEHOLDER_HREF, location: 'Oslo, NO', name: 'NDC Oslo' },
    format: 'Talk',
    id: 'ndc-oslo-2026',
    talkId: 'the-shopping-dead',
    videoHref: 'https://youtu.be/a2QGmzYKo4Y',
  },
  {
    date: '2026-06-08',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Future Frontend',
    },
    format: 'Talk',
    id: 'future-frontend-2026',
    talkId: 'raiders-of-the-lost-colors',
    videoHref: 'https://youtu.be/mNqKPJHdW7w',
  },
  {
    date: '2026-06-03',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Copenhagen, DK',
      name: 'NDC Copenhagen',
    },
    format: 'Talk',
    id: 'ndc-copenhagen-2026',
    talkId: 'building-better-components',
    videoHref: 'https://youtu.be/u-VQcYz9-O8',
  },
  {
    date: '2026-02-25',
    event: { href: PLACEHOLDER_HREF, location: 'Virtual', name: 'axe-con' },
    format: 'Talk',
    id: 'axe-con-2026',
    talkId: 'raiders-of-the-lost-colors',
  },
  {
    date: '2026-02-23',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'HelsinkiJS',
    },
    format: 'Talk',
    id: 'helsinkijs-2026-02',
    talkId: 'raiders-of-the-lost-colors',
  },
  {
    date: '2026-02-11',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Hive Helsinki',
    },
    format: 'Talk',
    id: 'hive-helsinki-2026-02',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2026-02-05',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Tampere, FI',
      name: 'TampereJS',
    },
    format: 'Talk',
    id: 'tamperejs-2026-02',
    talkId: 'raiders-of-the-lost-colors',
  },
  {
    date: '2025-12-17',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2025-12',
    talkId: 'the-shopping-dead',
    videoHref: 'https://youtu.be/Qi_eVY4Bm0A',
  },
  {
    date: '2025-10-11',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Chișinău, MD',
      name: 'Moldova DevCon',
    },
    format: 'Talk',
    id: 'moldova-devcon-2025',
    talkId: 'the-shopping-dead',
    videoHref: 'https://youtu.be/MjF22vmT3pY',
  },
  {
    date: '2025-09-12',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Copenhagen, DK',
      name: 'NDC Copenhagen',
    },
    format: 'Talk',
    id: 'ndc-copenhagen-2025',
    talkId: 'the-shopping-dead',
    videoHref: 'https://youtu.be/PSlx7iHyBQU',
  },
  {
    date: '2025-08-27',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Hive Helsinki',
    },
    format: 'Talk',
    id: 'hive-helsinki-2025-08',
    talkId: 'navigating-a-tough-job-market',
  },
  {
    date: '2025-06-03',
    event: { href: PLACEHOLDER_HREF, location: 'Berlin, DE', name: 'Webinale' },
    format: 'Talk',
    id: 'webinale-2025',
    talkId: 'approach-with-care',
  },
  {
    date: '2025-05-29',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Virtual',
      name: 'Into Design Systems',
    },
    format: 'Talk',
    id: 'into-design-systems-2025',
    talkId: 'handoff',
  },
  {
    date: '2025-05-28',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2025-05',
    talkId: 'lift-off-hand-off',
  },
  {
    date: '2025-05-27',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Future Frontend',
    },
    format: 'MC',
    id: 'future-frontend-2025-mc',
    talkId: 'conference-mc',
  },
  {
    date: '2025-05-21',
    event: { href: PLACEHOLDER_HREF, location: 'Oslo, NO', name: 'NDC Oslo' },
    format: 'Talk',
    id: 'ndc-oslo-2025',
    talkId: 'building-better-components',
    videoHref: 'https://youtu.be/4NvU4yor1FQ',
  },
  {
    date: '2025-03-11',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'HelsinkiJS',
    },
    format: 'Talk',
    id: 'helsinkijs-2025-03',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2025-02-27',
    event: { href: PLACEHOLDER_HREF, location: 'Virtual', name: 'axe-con' },
    format: 'Talk',
    id: 'axe-con-2025',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2025-02-24',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Future Frontend',
    },
    format: 'Talk',
    id: 'future-frontend-2025-beyond-javascript',
    talkId: 'beyond-javascript',
  },
  {
    date: '2025-02-06',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Tampere, FI',
      name: 'TampereJS',
    },
    format: 'Talk',
    id: 'tamperejs-2025-02',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2024-12-18',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2024-12',
    talkId: 'beyond-javascript',
  },
  {
    date: '2024-12-05',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Posti TechCon',
    },
    format: 'Talk',
    id: 'posti-techcon-2024',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-11-15',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Vilnius, LT',
      name: 'Build Stuff',
    },
    format: 'Talk',
    id: 'build-stuff-2024',
    talkId: 'building-better-components',
    videoHref: 'https://youtu.be/UeXTQGC6Q38',
  },
  {
    date: '2024-11-02',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Chișinău, MD',
      name: 'Moldova DevCon',
    },
    format: 'Talk',
    id: 'moldova-devcon-2024',
    talkId: 'approach-with-care',
    videoHref: 'https://youtu.be/U5juohesGn0',
  },
  {
    date: '2024-10-24',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Stockholm, SE',
      name: 'STHLM Xperience',
    },
    format: 'Talk',
    id: 'sthlm-xperience-2024',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-10-03',
    event: { href: PLACEHOLDER_HREF, location: 'Remote', name: 'RenderCon' },
    format: 'Talk',
    id: 'rendercon-2024',
    talkId: 'building-better-components',
  },
  {
    date: '2024-10-02',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Netlight',
    },
    format: 'Talk',
    id: 'netlight-2024-10',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-07-11',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Tallinn, EE',
      name: 'TallinnJS',
    },
    format: 'Talk',
    id: 'tallinnjs-2024-07',
    talkId: 'beyond-javascript',
  },
  {
    date: '2024-05-29',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'Hive Helsinki',
    },
    format: 'Talk',
    id: 'hive-helsinki-2024-05',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-05-07',
    event: { href: PLACEHOLDER_HREF, location: 'Mainz, DE', name: 'enterJS' },
    format: 'Talk',
    id: 'enterjs-2024',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2024-04-04',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Tampere, FI',
      name: 'TampereJS',
    },
    format: 'Talk',
    id: 'tamperejs-2024-04',
    talkId: 'building-better-components',
  },
  {
    date: '2024-03-22',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Pontiac, MI, US',
      name: 'Michigan Technology Conference',
    },
    format: 'Talk',
    id: 'michigan-technology-conference-2024-keys-to-an-accessibility-mindset',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2024-03-21',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Pontiac, MI, US',
      name: 'Michigan Technology Conference',
    },
    format: 'Talk',
    id: 'michigan-technology-conference-2024-building-better-components',
    talkId: 'building-better-components',
  },
  {
    date: '2024-02-29',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Helsinki, FI',
      name: 'HelsinkiJS',
    },
    format: 'Talk',
    id: 'helsinkijs-2024-02',
    talkId: 'building-better-components',
  },
  {
    date: '2024-02-28',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2024-02',
    talkId: 'building-better-components',
  },
  {
    date: '2023-09-29',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Remote',
      name: 'RenderCon Nairobi',
    },
    format: 'Talk',
    id: 'rendercon-nairobi-2023',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2023-09-13',
    event: {
      href: PLACEHOLDER_HREF,
      location: 'Berlin, DE',
      name: 'StackConf Berlin',
    },
    format: 'Talk',
    id: 'stackconf-berlin-2023',
    talkId: 'keys-to-an-accessibility-mindset',
    videoHref: 'https://youtu.be/lMXObX6WgCw',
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
