import { describe, expect, it } from 'vitest';

import {
  appearances,
  getRecent,
  getUpcoming,
  PLACEHOLDER_HREF,
  talks,
  withTalk,
} from './events';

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
    ).toHaveLength(2);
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
    for (const { event, slidesHref, ticketsHref, videoHref } of appearances) {
      expect([event.href, slidesHref, ticketsHref, videoHref]).not.toContain(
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
