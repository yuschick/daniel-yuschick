import { articles } from '@portfolio-content/articles';
import { describe, expect, it } from 'vitest';

import { highlightCode } from './highlightCode';

/** Compiling a grammar is slow the first time, more so while every suite runs. */
const COLD_START_TIMEOUT = 30_000;

describe('highlightCode', () => {
  it.each(articles)(
    'keeps the code of $slug exactly as written (article D15)',
    ({ body }) => {
      for (const block of body) {
        if (block.kind === 'code') {
          const text = highlightCode(block)
            .map((line) => line.map((token) => token.text).join(''))
            .join('\n');

          expect(text).toBe(block.code);
        }
      }
    },
    COLD_START_TIMEOUT,
  );

  it('gives CSS its roles', () => {
    const [selector, declaration] = highlightCode({
      code: '.item {\n  rotate: 180deg;\n}',
      language: 'css',
    });

    expect(selector?.at(0)).toEqual({ role: 'name', text: '.item' });
    expect(declaration?.find(({ text }) => text.includes('rotate'))?.role).toBe(
      'plain',
    );
  });

  it('gives TSX its roles, as the frames draw them', () => {
    const roles = new Map(
      highlightCode({
        code: '// A note\ntype Theme = \'primary\';\n<Button theme="primary" />;',
        language: 'tsx',
      })
        .flat()
        .map(({ role, text }) => [text.trim(), role]),
    );

    expect(roles.get('// A note')).toBe('comment');
    expect(roles.get('type')).toBe('keyword');
    expect(roles.get('Theme')).toBe('name');
    expect(roles.get("'primary'")).toBe('string');
    expect(roles.get('Button')).toBe('name');
    expect(roles.get('theme')).toBe('plain');
  });

  it("reads the comments in an article's JSON", () => {
    const [, comment] = highlightCode({
      code: '{\n  /* Base setup */\n  "extends": []\n}',
      language: 'json',
    });

    expect(comment?.at(-1)?.role).toBe('comment');
  });
});
