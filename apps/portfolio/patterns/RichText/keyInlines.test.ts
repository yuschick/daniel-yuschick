import { describe, expect, it } from 'vitest';

import { keyInlines } from './keyInlines';

describe('keyInlines', () => {
  it('gives every run its own key, even when two read the same', () => {
    const keyed = keyInlines({
      text: [
        { kind: 'text', text: 'one' },
        { href: 'https://example.com', kind: 'link', label: 'link' },
        { kind: 'text', text: 'one' },
      ],
    });

    expect(keyed.map(({ key }) => key)).toEqual(['text:0', 'link:3', 'text:7']);
  });
});
