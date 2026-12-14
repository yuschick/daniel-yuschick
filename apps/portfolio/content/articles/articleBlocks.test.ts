import { describe, expect, it } from 'vitest';

import type { ArticleBlock } from './article.types';
import { getContents, placeBlocks } from './articleBlocks';
import { articles, getAdjacentArticles } from './articles';
import {
  changeWithCode,
  changeWithoutCode,
  updatedArticle,
} from './updates.mock';

interface HeadingOptions {
  level?: 2 | 3;
  text: string;
}

const heading = ({ level = 2, text }: HeadingOptions): ArticleBlock => ({
  kind: 'heading',
  level,
  text,
});
const code: ArticleBlock = { code: 'a', kind: 'code', language: 'css' };

describe('placeBlocks', () => {
  it('gives a heading an id from its text, and numbers a repeat (article D13)', () => {
    const body = [
      heading({ text: 'Me, Myself And UI' }),
      heading({ text: 'You’re So Vain' }),
      heading({ text: 'Recap' }),
      heading({ text: 'Recap' }),
    ];

    expect(placeBlocks({ body }).map(({ id }) => id)).toEqual([
      'me-myself-and-ui',
      'youre-so-vain',
      'recap',
      'recap-2',
    ]);
  });

  it('counts each kind on its own (article D18)', () => {
    const body = [code, heading({ text: 'One' }), code];

    expect(placeBlocks({ body }).map(({ count }) => count)).toEqual([1, 1, 2]);
  });

  it("gives a note its change and its update's date (article D28)", () => {
    const notes = placeBlocks(updatedArticle).flatMap(({ block }) =>
      block.kind === 'note' ? [block.note] : [],
    );

    expect(notes).toEqual([
      { change: changeWithCode, codeCount: 1, date: '2026-12-14' },
      { change: changeWithoutCode, date: '2026-12-14' },
    ]);
  });

  it("counts a note's code with the article's other code, in reading order (article D18)", () => {
    const counts = placeBlocks(updatedArticle).flatMap(({ block, count }) =>
      block.kind === 'code' ? [count] : [],
    );

    expect(counts).toEqual([2, 3]);
  });

  it('refuses a note whose change is in no update (article D28)', () => {
    expect(() =>
      placeBlocks({
        ...updatedArticle,
        body: [{ changeId: 'missing', kind: 'note' }],
      }),
    ).toThrow('missing');
    expect(() =>
      placeBlocks({ body: [{ changeId: 'missing', kind: 'note' }] }),
    ).toThrow('missing');
  });

  it('refuses two notes that show the same change (article D28, D30)', () => {
    expect(() =>
      placeBlocks({
        ...updatedArticle,
        body: [
          { changeId: 'clamp-support', kind: 'note' },
          { changeId: 'clamp-support', kind: 'note' },
        ],
      }),
    ).toThrow('clamp-support');
  });

  it('gives every block of every article a unique id', () => {
    for (const { body, updates } of articles) {
      const ids = placeBlocks({ body, updates }).map(({ id }) => id);

      expect(ids).not.toContain('');
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('getContents', () => {
  it('lists the h2s only', () => {
    const body = [
      heading({ text: 'One' }),
      heading({ level: 3, text: 'Part' }),
      heading({ text: 'Two' }),
      heading({ text: 'Three' }),
    ];

    expect(getContents({ body })).toEqual([
      { id: 'one', title: 'One' },
      { id: 'two', title: 'Two' },
      { id: 'three', title: 'Three' },
    ]);
  });

  it('is empty with fewer than three (article D4)', () => {
    expect(
      getContents({
        body: [heading({ text: 'One' }), heading({ text: 'Two' })],
      }),
    ).toEqual([]);
  });
});

describe('getAdjacentArticles', () => {
  it('gives the articles either side, newest first (article D23)', () => {
    const [newest, second, third] = articles;

    expect(second && getAdjacentArticles({ slug: second.slug })).toEqual({
      newer: newest,
      older: third,
    });
  });

  it('leaves out what the newest and the oldest have no neighbor for', () => {
    const newest = articles.at(0);
    const oldest = articles.at(-1);

    expect(
      newest && getAdjacentArticles({ slug: newest.slug }).newer,
    ).toBeUndefined();
    expect(
      oldest && getAdjacentArticles({ slug: oldest.slug }).older,
    ).toBeUndefined();
  });
});

describe('the articles', () => {
  it('hold no placeholder text', () => {
    for (const article of articles) {
      expect(JSON.stringify(article)).not.toMatch(/\bTBC\b|\bTODO:|@@IMAGE/);
    }
  });
});
