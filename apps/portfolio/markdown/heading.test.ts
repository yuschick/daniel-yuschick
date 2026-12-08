import { describe, expect, it } from 'vitest';

import { heading } from './heading';

describe('heading', () => {
  it('prefixes one # per level', () => {
    expect(heading({ level: 1, text: 'Daniel Yuschick' })).toBe(
      '# Daniel Yuschick',
    );
    expect(heading({ level: 3, text: 'Posti' })).toBe('### Posti');
  });

  it('escapes its text', () => {
    expect(heading({ level: 2, text: '#1 *best*' })).toBe('## \\#1 \\*best\\*');
  });
});
