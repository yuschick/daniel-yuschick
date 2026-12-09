import { describe, expect, it } from 'vitest';

import { linkList } from './linkList';

describe('linkList', () => {
  it('lists each link absolutely, leaving out any without an href', () => {
    expect(
      linkList({
        links: [
          { href: '/work', label: 'All work' },
          { label: 'Slides' },
          { href: 'https://youtu.be/abc', label: 'Watch' },
        ],
      }),
    ).toBe(
      '- [All work](https://danielyuschick.com/work)\n- [Watch](https://youtu.be/abc)',
    );
  });

  it('renders nothing when no link has an href', () => {
    expect(linkList({ links: [{ label: 'Slides' }] })).toBe('');
  });
});
