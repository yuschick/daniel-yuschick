import type { Appearance } from '@portfolio-content/events';
import { describe, expect, it } from 'vitest';

import { eventRow, ticketBlocks } from './events';

const talk = { summary: 'How live regions work.', title: 'The Shopping Dead' };

const upcoming: Appearance = {
  date: '2027-01-29',
  event: {
    country: 'UK',
    href: 'https://ndclondon.com',
    location: 'London, UK',
    name: 'NDC London',
  },
  format: 'Talk',
  id: 'ndc-london-2027',
  talkId: 'the-shopping-dead',
  ticketsHref: 'https://ndclondon.com/tickets',
};

const past: Appearance = {
  date: '2026-10-22',
  event: { country: 'UK', location: 'Newcastle, UK', name: 'Converge' },
  format: 'Talk',
  id: 'converge-2026',
  slides: { href: '/slides/converge.pdf', size: '2.4 MB' },
  talkId: 'codebase-to-community',
  videoHref: 'https://youtu.be/yzUrVxONOGs',
};

describe('ticketBlocks', () => {
  it('renders the title as a ###, then the event line, date, summary and links', () => {
    expect(ticketBlocks({ upcoming: { appearance: upcoming, talk } })).toEqual([
      '### The Shopping Dead',
      'NDC London · London, UK · Talk',
      '29 Jan 2027',
      'How live regions work.',
      '- [Get tickets](https://ndclondon.com/tickets)\n- [Visit](https://ndclondon.com/)',
    ]);
  });

  it('leaves out a missing summary and the links that don’t exist', () => {
    expect(
      ticketBlocks({
        upcoming: {
          appearance: {
            ...upcoming,
            event: { location: 'London, UK', name: 'NDC London' },
            ticketsHref: undefined,
          },
          talk: { title: 'The Shopping Dead' },
        },
      }),
    ).toEqual([
      '### The Shopping Dead',
      'NDC London · London, UK · Talk',
      '29 Jan 2027',
    ]);
  });
});

describe('eventRow', () => {
  it('renders the row, then Watch and Slides, absolutely', () => {
    expect(eventRow({ recent: { appearance: past, talk } })).toBe(
      'Converge (22 Oct 2026 · Newcastle, UK): The Shopping Dead\n- [Watch](https://youtu.be/yzUrVxONOGs)\n- [Slides](https://danielyuschick.com/slides/converge.pdf)',
    );
  });

  it('renders the row alone when it has no links', () => {
    expect(
      eventRow({
        recent: {
          appearance: { ...past, slides: undefined, videoHref: undefined },
          talk,
        },
      }),
    ).toBe('Converge (22 Oct 2026 · Newcastle, UK): The Shopping Dead');
  });
});
