import { describe, expect, it } from 'vitest';

import { keyTokens } from './keyTokens';

describe('keyTokens', () => {
  it('keys each line by its number and each token by where it starts', () => {
    const lines = keyTokens({
      lines: [
        [
          { role: 'keyword', text: 'const' },
          { role: 'plain', text: ' ' },
          { role: 'plain', text: 'a' },
        ],
        [],
      ],
    });

    expect(lines.map(({ key }) => key)).toEqual([1, 2]);
    expect(lines[0]?.tokens.map(({ key }) => key)).toEqual([0, 5, 6]);
    expect(lines[0]?.tokens.map(({ text }) => text).join('')).toBe('const a');
  });
});
