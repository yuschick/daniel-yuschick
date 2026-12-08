import { describe, expect, it } from 'vitest';

import { paragraph } from './paragraph';

describe('paragraph', () => {
  it('renders plain text as written', () => {
    expect(paragraph({ text: 'Open to design systems roles' })).toBe(
      'Open to design systems roles',
    );
  });

  it('escapes its text', () => {
    expect(paragraph({ text: '- not a list' })).toBe('\\- not a list');
  });
});
