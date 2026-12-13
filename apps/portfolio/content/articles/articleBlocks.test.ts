import { describe, expect, it } from 'vitest';

import type { ArticleBlock } from './article.types';
import { getContents, placeBlocks } from './articleBlocks';
import { articles, getAdjacentArticles } from './articles';

const heading = (text: string, level: 2 | 3 = 2): ArticleBlock => ({
  kind: 'heading',
  level,
  text,
});
const code: ArticleBlock = { code: 'a', kind: 'code', language: 'css' };

describe('placeBlocks', () => {
  it('gives a heading an id from its text, and numbers a repeat (article D13)', () => {
    const body = [
      heading('Me, Myself And UI'),
      heading('You’re So Vain'),
      heading('Recap'),
      heading('Recap'),
    ];

    expect(placeBlocks({ body }).map(({ id }) => id)).toEqual([
      'me-myself-and-ui',
      'youre-so-vain',
      'recap',
      'recap-2',
    ]);
  });

  it('counts each kind on its own (article D18)', () => {
    const body = [code, heading('One'), code];

    expect(placeBlocks({ body }).map(({ count }) => count)).toEqual([1, 1, 2]);
  });

  it('gives every block of every article a unique id', () => {
    for (const { body } of articles) {
      const ids = placeBlocks({ body }).map(({ id }) => id);

      expect(ids).not.toContain('');
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('getContents', () => {
  it('lists the h2s only', () => {
    const body = [
      heading('One'),
      heading('Part', 3),
      heading('Two'),
      heading('Three'),
    ];

    expect(getContents({ body })).toEqual([
      { id: 'one', title: 'One' },
      { id: 'two', title: 'Two' },
      { id: 'three', title: 'Three' },
    ]);
  });

  it('is empty with fewer than three (article D4)', () => {
    expect(getContents({ body: [heading('One'), heading('Two')] })).toEqual([]);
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
