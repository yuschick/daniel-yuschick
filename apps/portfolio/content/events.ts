import convergeStage from '@portfolio-assets/events/converge-2026.jpg';
import type { StaticImageData } from 'next/image';

/**
 * Every speaking appearance, in one place: Home and the Speaking page derive
 * what they show from here, the stats included (home-sections D12, speaking
 * D2).
 */

/**
 * The stand-in for a link that doesn't exist yet. It's one constant, so a
 * search finds every filler before launch. The Link adapter treats `#` as a
 * fragment: a plain `<a>` with no icon. Appearances never use it: a link
 * that doesn't exist is left out, so the page renders nothing for it (D12).
 */
export const PLACEHOLDER_HREF = '#';

/** The build date: a rebuild moves the tickets, the rows and the stats on (speaking D18). */
export const BUILD_DATE = new Date();

/**
 * The event link texts both pages render. They're content, not interface, so
 * the pages and the twins read them from here (speaking D5).
 */
export const eventLabels = {
  getTickets: 'Get tickets',
  slides: 'Slides',
  visit: 'Visit',
  watch: 'Watch',
} satisfies Record<string, string>;

export interface Talk {
  /** The abstract, for the ticket. Optional until each talk has one (brain/speaking/talks.md). */
  summary?: string;
  title: string;
}

/** The catalog's roles, shown as written. */
export type AppearanceFormat = 'MC' | 'Talk' | 'Workshop';

/**
 * The countries the appearances are in, as their locations write them. A new
 * country is one added member, and a typo fails type-checking (speaking D3).
 */
export type CountryCode =
  'DE' | 'DK' | 'EE' | 'FI' | 'LT' | 'MD' | 'NL' | 'NO' | 'SE' | 'UK' | 'US';

export interface Appearance {
  /** An ISO 8601 date (D2). */
  date: string;
  /**
   * `href` is the event's site, left out until it exists. `country` is left
   * out for a virtual or remote appearance, and `location` is the display
   * text, which ends with the country (speaking D3).
   */
  event: {
    country?: CountryCode;
    href?: string;
    location: string;
    name: string;
  };
  format: AppearanceFormat;
  id: string;
  /** A photo from this appearance, with its alt text (A11Y-08). */
  image?: { alt: string; src: StaticImageData };
  /**
   * The deck: a PDF in `public/` and its size, as `formatFileSize` writes it
   * (speaking D6). Each link is left out until it exists, and the page
   * renders none for it.
   */
  slides?: { href: string; size: string };
  talkId: TalkId;
  ticketsHref?: string;
  /** A YouTube URL (speaking D5). */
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
      country: 'UK',
      location: 'London, UK',
      name: 'NDC London',
    },
    format: 'Talk',
    id: 'ndc-london-2027',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2026-11-26',
    event: {
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'Kesko Design System Monthly',
    },
    format: 'Talk',
    id: 'kesko-design-system-monthly-2026-11',
    talkId: 'codebase-to-community',
  },
  {
    date: '2026-11-25',
    event: {
      country: 'FI',
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2026-11',
    talkId: 'raiders-of-the-lost-colors',
  },
  {
    date: '2026-11-12',
    event: {
      country: 'EE',
      location: 'Tallinn, EE',
      name: 'TEDI Community Day',
    },
    format: 'Talk',
    id: 'tedi-community-day-2026',
    talkId: 'codebase-to-community',
  },
  {
    date: '2026-10-22',
    event: {
      country: 'UK',
      location: 'Newcastle, UK',
      name: 'Converge',
    },
    format: 'Talk',
    id: 'converge-2026',
    image: {
      alt: "Daniel Yuschick speaking on stage at Zeroheight's Converge conference in October 2026. He's on stage beneath a large screen that shows a slide that reads \"It's easier to build it ourselves.\"",
      src: convergeStage,
    },
    talkId: 'codebase-to-community',
    videoHref: 'https://youtu.be/yzUrVxONOGs',
  },
  {
    date: '2026-10-07',
    event: {
      country: 'NL',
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
      country: 'NL',
      location: 'Amsterdam, NL',
      name: 'Frontmania',
    },
    format: 'Talk',
    id: 'frontmania-2026-the-shopping-dead',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2026-09-17',
    event: { country: 'NO', location: 'Oslo, NO', name: 'NDC Oslo' },
    format: 'Talk',
    id: 'ndc-oslo-2026',
    talkId: 'the-shopping-dead',
    videoHref: 'https://youtu.be/a2QGmzYKo4Y',
  },
  {
    date: '2026-06-08',
    event: {
      country: 'FI',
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
      country: 'DK',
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
    event: { location: 'Virtual', name: 'axe-con' },
    format: 'Talk',
    id: 'axe-con-2026',
    talkId: 'raiders-of-the-lost-colors',
  },
  {
    date: '2026-02-23',
    event: {
      country: 'FI',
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
      country: 'FI',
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
      country: 'FI',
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
      country: 'FI',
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
      country: 'MD',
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
      country: 'DK',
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
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'Hive Helsinki',
    },
    format: 'Talk',
    id: 'hive-helsinki-2025-08',
    talkId: 'navigating-a-tough-job-market',
  },
  {
    date: '2025-06-03',
    event: { country: 'DE', location: 'Berlin, DE', name: 'Webinale' },
    format: 'Talk',
    id: 'webinale-2025',
    talkId: 'approach-with-care',
  },
  {
    date: '2025-05-29',
    event: {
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
      country: 'FI',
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
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'Future Frontend',
    },
    format: 'MC',
    id: 'future-frontend-2025-mc',
    talkId: 'conference-mc',
  },
  {
    date: '2025-05-21',
    event: { country: 'NO', location: 'Oslo, NO', name: 'NDC Oslo' },
    format: 'Talk',
    id: 'ndc-oslo-2025',
    talkId: 'building-better-components',
    videoHref: 'https://youtu.be/4NvU4yor1FQ',
  },
  {
    date: '2025-03-11',
    event: {
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'HelsinkiJS',
    },
    format: 'Talk',
    id: 'helsinkijs-2025-03',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2025-02-27',
    event: { location: 'Virtual', name: 'axe-con' },
    format: 'Talk',
    id: 'axe-con-2025',
    talkId: 'the-shopping-dead',
  },
  {
    date: '2025-02-24',
    event: {
      country: 'FI',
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
      country: 'FI',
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
      country: 'FI',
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
      country: 'FI',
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
      country: 'LT',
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
      country: 'MD',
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
      country: 'SE',
      location: 'Stockholm, SE',
      name: 'STHLM Xperience',
    },
    format: 'Talk',
    id: 'sthlm-xperience-2024',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-10-03',
    event: { location: 'Remote', name: 'RenderCon' },
    format: 'Talk',
    id: 'rendercon-2024',
    talkId: 'building-better-components',
  },
  {
    date: '2024-10-02',
    event: {
      country: 'FI',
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
      country: 'EE',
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
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'Hive Helsinki',
    },
    format: 'Talk',
    id: 'hive-helsinki-2024-05',
    talkId: 'approach-with-care',
  },
  {
    date: '2024-05-07',
    event: { country: 'DE', location: 'Mainz, DE', name: 'enterJS' },
    format: 'Talk',
    id: 'enterjs-2024',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2024-04-04',
    event: {
      country: 'FI',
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
      country: 'US',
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
      country: 'US',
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
      country: 'FI',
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
      country: 'FI',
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
      country: 'DE',
      location: 'Berlin, DE',
      name: 'StackConf Berlin',
    },
    format: 'Talk',
    id: 'stackconf-berlin-2023',
    talkId: 'keys-to-an-accessibility-mindset',
    videoHref: 'https://youtu.be/lMXObX6WgCw',
  },
  {
    date: '2023-05-31',
    event: {
      country: 'FI',
      location: 'Turku, FI',
      name: 'Turku ❤️ Frontend',
    },
    format: 'Talk',
    id: 'turku-frontend-2023-05',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2023-05-04',
    event: {
      country: 'FI',
      location: 'Tampere, FI',
      name: 'TampereJS',
    },
    format: 'Talk',
    id: 'tamperejs-2023-05',
    talkId: 'keys-to-an-accessibility-mindset',
  },
  {
    date: '2023-03-28',
    event: {
      country: 'FI',
      location: 'Helsinki, FI',
      name: 'HelsinkiJS',
    },
    format: 'Talk',
    id: 'helsinkijs-2023-03',
    talkId: 'keys-to-an-accessibility-mindset',
  },
];

/** An appearance with its talk, as the event patterns render it. */
export interface AppearanceWithTalk {
  appearance: Appearance;
  talk: Talk;
}

/** One year of past appearances, as Past events renders it (speaking D15). */
export interface AppearanceYear {
  /** Newest first. */
  appearances: AppearanceWithTalk[];
  year: number;
}

/** Milliseconds since the epoch for a date's UTC calendar day. */
function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Pairs an appearance with its talk. */
export function withTalk(appearance: Appearance): AppearanceWithTalk {
  return { appearance, talk: talks[appearance.talkId] };
}

export interface ListUpcomingOptions {
  /** The build date. */
  now: Date;
}

/**
 * Every upcoming appearance: on or after today's UTC day, so a talk stays
 * upcoming through its own day, soonest first (speaking D13).
 *
 * @returns The appearances, empty when nothing is booked.
 */
export function listUpcoming({ now }: ListUpcomingOptions): Appearance[] {
  const today = utcDay(now);

  return appearances
    .filter((appearance) => utcDay(new Date(appearance.date)) >= today)
    .sort((first, second) => first.date.localeCompare(second.date));
}

export interface GetUpcomingOptions {
  /** The build date. */
  now: Date;
}

/**
 * The next appearance: the first of `listUpcoming` (D12).
 *
 * @returns The appearance, or `undefined` when nothing is booked.
 */
export function getUpcoming({
  now,
}: GetUpcomingOptions): Appearance | undefined {
  return listUpcoming({ now }).at(0);
}

interface ListPastOptions {
  /** The build date. */
  now: Date;
}

/** Every past appearance: before today's UTC day, newest first (D12). */
function listPast({ now }: ListPastOptions): Appearance[] {
  const today = utcDay(now);

  return appearances
    .filter((appearance) => utcDay(new Date(appearance.date)) < today)
    .sort((first, second) => second.date.localeCompare(first.date));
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
  return listPast({ now }).slice(0, count);
}

export interface GetLatestRecordingOptions {
  /** The build date. */
  now: Date;
  talkId: TalkId;
}

/** An appearance with a recording. */
export type RecordedAppearance = Appearance & { videoHref: string };

/**
 * A talk's newest recording, for an article about the same thing (article
 * D22).
 *
 * @returns The appearance, or `undefined` when none was recorded.
 */
export function getLatestRecording({
  now,
  talkId,
}: GetLatestRecordingOptions): RecordedAppearance | undefined {
  return listPast({ now }).find(
    (appearance): appearance is RecordedAppearance =>
      appearance.talkId === talkId && appearance.videoHref !== undefined,
  );
}

export interface GroupPastByYearOptions {
  /** The build date. */
  now: Date;
}

/**
 * The past appearances grouped by their UTC year, newest year first and
 * newest first within it (speaking D15).
 *
 * @returns One entry per year with an appearance.
 */
export function groupPastByYear({
  now,
}: GroupPastByYearOptions): AppearanceYear[] {
  const years: AppearanceYear[] = [];

  for (const appearance of listPast({ now })) {
    const year = new Date(appearance.date).getUTCFullYear();
    const current = years.at(-1);

    if (current?.year === year) {
      current.appearances.push(withTalk(appearance));
    } else {
      years.push({ appearances: [withTalk(appearance)], year });
    }
  }

  return years;
}

export interface SpeakingStats {
  /** Every past appearance, whatever its format: a talk, a workshop and an MC slot count once each. */
  appearances: number;
  /** The distinct countries; a virtual or remote appearance adds none. */
  countries: number;
  /** The distinct event names, so every edition of a series counts once. */
  events: number;
  /** The UTC year of the earliest past appearance. */
  since: number;
}

export interface GetSpeakingStatsOptions {
  /** The build date. */
  now: Date;
}

/**
 * The counts Home and Speaking show, derived from the past appearances, so
 * nobody updates them by hand (speaking D2).
 *
 * @returns The counts and the first year.
 */
export function getSpeakingStats({
  now,
}: GetSpeakingStatsOptions): SpeakingStats {
  const past = listPast({ now });
  const earliest = past.at(-1);

  return {
    appearances: past.length,
    countries: new Set(
      past.flatMap(({ event }) => (event.country ? [event.country] : [])),
    ).size,
    events: new Set(past.map(({ event }) => event.name)).size,
    since: earliest
      ? new Date(earliest.date).getUTCFullYear()
      : now.getUTCFullYear(),
  };
}

export interface WatchLinkNameOptions {
  /** The event's name. */
  event: string;
  /** The talk's title. */
  talk: string;
}

/**
 * The accessible name of a Watch link, which starts with its visible text
 * (2.5.3, A11Y-04; speaking D5).
 *
 * @returns "Watch {talk} from {event} on YouTube".
 */
export function watchLinkName({ event, talk }: WatchLinkNameOptions): string {
  return `${eventLabels.watch} ${talk} from ${event} on YouTube`;
}

export interface SlidesLinkNameOptions {
  /** The event's name. */
  event: string;
  /** The file's size, as `formatFileSize` writes it. */
  size: string;
  /** The talk's title. */
  talk: string;
}

/**
 * The accessible name of a Slides link: a download, so it names the format
 * and size, and it contains the visible text (2.5.3, A11Y-04; speaking D5).
 *
 * @returns "Download {talk} slides from {event} (PDF, {size})".
 */
export function slidesLinkName({
  event,
  size,
  talk,
}: SlidesLinkNameOptions): string {
  return `Download ${talk} ${eventLabels.slides.toLowerCase()} from ${event} (PDF, ${size})`;
}

export interface VisitLinkNameOptions {
  /** The event's name. */
  event: string;
}

/**
 * The accessible name of a Visit link, which starts with its visible text
 * (2.5.3, A11Y-04; speaking D5).
 *
 * @returns "Visit the {event} website".
 */
export function visitLinkName({ event }: VisitLinkNameOptions): string {
  return `${eventLabels.visit} the ${event} website`;
}
