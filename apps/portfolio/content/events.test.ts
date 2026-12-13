import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatFileSize } from '@portfolio-utils/formatFileSize';
import { describe, expect, it } from 'vitest';

import {
  appearances,
  eventLabels,
  getLatestRecording,
  getRecent,
  getSpeakingStats,
  getUpcoming,
  groupPastByYear,
  listUpcoming,
  PLACEHOLDER_HREF,
  slidesLinkName,
  talks,
  visitLinkName,
  watchLinkName,
  withTalk,
} from './events';

/** The day the counts were last checked by hand (speaking D2). */
const STATS_DAY = new Date('2026-12-09T12:00:00Z');

describe('listUpcoming', () => {
  it('returns every appearance on or after today, soonest first', () => {
    expect(
      listUpcoming({ now: new Date('2026-11-25T12:00:00Z') }).map(
        (appearance) => appearance.id,
      ),
    ).toEqual([
      'turku-frontend-2026-11',
      'kesko-design-system-monthly-2026-11',
      'ndc-london-2027',
    ]);
  });

  it('returns nothing once every appearance has passed', () => {
    expect(listUpcoming({ now: new Date('2027-01-30T00:00:00Z') })).toEqual([]);
  });
});

describe('getUpcoming', () => {
  it('returns the earliest appearance after today', () => {
    expect(getUpcoming({ now: new Date('2026-12-08T12:00:00Z') })?.id).toBe(
      'ndc-london-2027',
    );
  });

  it('keeps an appearance upcoming through its own UTC day', () => {
    expect(getUpcoming({ now: new Date('2027-01-29T23:59:00Z') })?.id).toBe(
      'ndc-london-2027',
    );
  });

  it('returns undefined once every appearance has passed', () => {
    expect(
      getUpcoming({ now: new Date('2027-01-30T00:00:00Z') }),
    ).toBeUndefined();
  });
});

describe('getLatestRecording', () => {
  it("returns a talk's newest past recording (article D22)", () => {
    expect(
      getLatestRecording({
        now: new Date('2026-12-13T12:00:00Z'),
        talkId: 'building-better-components',
      })?.event.name,
    ).toBe('NDC Copenhagen');
  });

  it('returns none for a talk without one', () => {
    expect(
      getLatestRecording({ now: STATS_DAY, talkId: 'conference-mc' }),
    ).toBeUndefined();
  });
});

describe('getRecent', () => {
  it('returns up to count past appearances, newest first', () => {
    expect(
      getRecent({ count: 3, now: new Date('2026-12-08T12:00:00Z') }).map(
        (appearance) => appearance.id,
      ),
    ).toEqual([
      'kesko-design-system-monthly-2026-11',
      'turku-frontend-2026-11',
      'tedi-community-day-2026',
    ]);
  });

  it('leaves out an appearance on today’s UTC day', () => {
    expect(
      getRecent({ count: 1, now: new Date('2026-11-26T08:00:00Z') }).at(0)?.id,
    ).toBe('turku-frontend-2026-11');
  });

  it('returns fewer than count when the history is shorter', () => {
    expect(
      getRecent({ count: 10, now: new Date('2023-09-30T00:00:00Z') }),
    ).toHaveLength(5);
  });
});

describe('the events', () => {
  it('points every appearance at a talk that exists', () => {
    for (const appearance of appearances) {
      expect(talks[appearance.talkId]).toBeDefined();
    }
  });

  it('pairs an appearance with its talk', () => {
    for (const appearance of appearances) {
      expect(withTalk(appearance)).toEqual({
        appearance,
        talk: talks[appearance.talkId],
      });
    }
  });

  it('leaves out a link that does not exist instead of a placeholder', () => {
    for (const { event, slides, ticketsHref, videoHref } of appearances) {
      expect([event.href, slides?.href, ticketsHref, videoHref]).not.toContain(
        PLACEHOLDER_HREF,
      );
    }
  });

  it('lists the appearances newest first', () => {
    const dates = appearances.map((appearance) => appearance.date);

    expect(dates).toEqual(
      [...dates].sort((first, second) => second.localeCompare(first)),
    );
  });

  it('gives every appearance a unique id', () => {
    const ids = appearances.map((appearance) => appearance.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('groupPastByYear', () => {
  const years = groupPastByYear({ now: STATS_DAY });

  it('groups the past appearances by UTC year, newest year first', () => {
    expect(years.map(({ year }) => year)).toEqual([2026, 2025, 2024, 2023]);
  });

  it('keeps each year newest first, with its talks', () => {
    for (const { appearances: yearAppearances, year } of years) {
      const dates = yearAppearances.map(({ appearance }) => appearance.date);

      expect(dates.every((date) => date.startsWith(`${String(year)}-`))).toBe(
        true,
      );
      expect(dates).toEqual(
        [...dates].sort((first, second) => second.localeCompare(first)),
      );

      for (const { appearance, talk } of yearAppearances) {
        expect(talk).toBe(talks[appearance.talkId]);
      }
    }
  });

  it('holds every past appearance once and no upcoming one', () => {
    const ids = years.flatMap(({ appearances: yearAppearances }) =>
      yearAppearances.map(({ appearance }) => appearance.id),
    );

    expect(ids).toHaveLength(appearances.length - 1);
    expect(ids).not.toContain('ndc-london-2027');
  });
});

describe('getSpeakingStats', () => {
  it('counts the past appearances, events and countries (speaking D2)', () => {
    expect(getSpeakingStats({ now: STATS_DAY })).toEqual({
      appearances: 46,
      countries: 11,
      events: 25,
      since: 2023,
    });
  });

  it('leaves out an appearance on today’s UTC day', () => {
    expect(
      getSpeakingStats({ now: new Date('2023-09-29T23:00:00Z') }).appearances,
    ).toBe(4);
  });

  it('counts the MC as an appearance', () => {
    const before = getSpeakingStats({ now: new Date('2025-05-27T00:00:00Z') });
    const after = getSpeakingStats({ now: new Date('2025-05-28T00:00:00Z') });

    expect(after.appearances - before.appearances).toBe(1);
  });

  it('adds no country for a virtual or remote appearance', () => {
    // RenderCon Nairobi (remote), on 2023-09-29
    const before = getSpeakingStats({ now: new Date('2023-09-29T00:00:00Z') });
    const after = getSpeakingStats({ now: new Date('2023-09-30T00:00:00Z') });

    expect(after.appearances - before.appearances).toBe(1);
    expect(after.events - before.events).toBe(1);
    expect(after.countries).toBe(before.countries);
  });

  it('counts every edition of a series once', () => {
    // NDC Oslo 2025 and 2026 are one event
    const before = getSpeakingStats({ now: new Date('2026-09-17T00:00:00Z') });
    const after = getSpeakingStats({ now: new Date('2026-09-18T00:00:00Z') });

    expect(after.appearances - before.appearances).toBe(1);
    expect(after.events).toBe(before.events);
  });
});

describe('the event link names (speaking D5)', () => {
  it('names a Watch link for its talk, event and YouTube, starting with its label', () => {
    const name = watchLinkName({
      event: 'Converge',
      talk: 'Codebase to Community: Rebuilding Trust in Legacy Design Systems',
    });

    expect(name).toBe(
      'Watch Codebase to Community: Rebuilding Trust in Legacy Design Systems from Converge on YouTube',
    );
    expect(name.startsWith(eventLabels.watch)).toBe(true);
  });

  it('names a Slides link as a download with its size, containing its label', () => {
    const name = slidesLinkName({
      event: 'Converge',
      size: '2.4 MB',
      talk: 'Codebase to Community',
    });

    expect(name).toBe(
      'Download Codebase to Community slides from Converge (PDF, 2.4 MB)',
    );
    expect(name.toLowerCase()).toContain(eventLabels.slides.toLowerCase());
  });

  it('names a Visit link for its event, starting with its label', () => {
    const name = visitLinkName({ event: 'NDC London' });

    expect(name).toBe('Visit the NDC London website');
    expect(name.startsWith(eventLabels.visit)).toBe(true);
  });
});

describe('the event data', () => {
  it('ends each location with its country, or is virtual or remote without one (speaking D3)', () => {
    for (const { event } of appearances) {
      if (event.country) {
        expect(event.location.endsWith(`, ${event.country}`)).toBe(true);
      } else {
        expect(['Remote', 'Virtual']).toContain(event.location);
      }
    }
  });

  it('links every video to YouTube, so Watch’s name stays true (speaking D5)', () => {
    for (const { videoHref } of appearances) {
      if (videoHref !== undefined) {
        expect(new URL(videoHref).hostname).toMatch(
          /^(?:youtu\.be|(?:www\.)?youtube\.com)$/,
        );
      }
    }
  });

  it('serves each deck from public/, with its size (speaking D6)', () => {
    for (const { slides } of appearances) {
      if (slides !== undefined) {
        // From this file's folder: Vite rewrites `new URL(…, import.meta.url)` as an asset import
        const path = join(
          dirname(fileURLToPath(import.meta.url)),
          '../public',
          slides.href,
        );

        expect(existsSync(path)).toBe(true);
        expect(slides.size).toBe(
          formatFileSize({ bytes: readFileSync(path).byteLength }),
        );
      }
    }
  });
});
