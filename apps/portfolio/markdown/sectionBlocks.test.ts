import { describe, expect, it } from 'vitest';

import { sectionBlocks } from './sectionBlocks';

describe('sectionBlocks', () => {
  it('renders the ##, the description and the action, then the content', () => {
    expect(
      sectionBlocks({
        content: ['Content'],
        section: {
          action: { href: '/work', kind: 'link', label: 'All work' },
          description: 'The description.',
          id: 'selected-work',
          title: 'Selected work',
        },
      }),
    ).toEqual([
      '## Selected work',
      'The description.',
      '[All work](https://danielyuschick.com/work)',
      'Content',
    ]);
  });

  it('leaves out a missing description and action', () => {
    expect(
      sectionBlocks({
        content: [],
        section: { id: 'upcoming', title: 'Upcoming' },
      }),
    ).toEqual(['## Upcoming']);
  });
});
