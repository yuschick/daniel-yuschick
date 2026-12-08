import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';

describe('escapeMarkdown', () => {
  it('leaves plain prose as written', () => {
    expect(
      escapeMarkdown("Design System Architecture & Engineering · 169k+ it's"),
    ).toBe("Design System Architecture & Engineering · 169k+ it's");
  });

  it('escapes inline syntax anywhere in the text', () => {
    expect(escapeMarkdown('a *b* _c_ `d` [e] <f> ~g~ \\h')).toBe(
      'a \\*b\\* \\_c\\_ \\`d\\` \\[e\\] \\<f> \\~g\\~ \\\\h',
    );
  });

  it('escapes entity references', () => {
    expect(escapeMarkdown('&amp; & &#169;')).toBe('\\&amp; & \\&#169;');
  });

  it('escapes a block marker at the start', () => {
    expect(escapeMarkdown('# Not a heading')).toBe('\\# Not a heading');
    expect(escapeMarkdown('> Not a quote')).toBe('\\> Not a quote');
    expect(escapeMarkdown('- Not an item')).toBe('\\- Not an item');
    expect(escapeMarkdown('+ Not an item')).toBe('\\+ Not an item');
    expect(escapeMarkdown('2024. Not an item')).toBe('2024\\. Not an item');
  });

  it('leaves the same characters alone mid-text', () => {
    expect(escapeMarkdown('CSS-Tricks #1 in 2024. 60+')).toBe(
      'CSS-Tricks #1 in 2024. 60+',
    );
  });
});
