import { describe, expect, it } from 'vitest';

import type { ArticleBlock } from './article.types';
import { placeBlocks } from './articleBlocks';
import {
  ARTICLE_SLUGS,
  articles,
  getArticle,
  getArticles,
  getReadingMinutes,
  WORDS_PER_MINUTE,
} from './articles';

const words = (count: number): string => Array(count).fill('word').join(' ');

describe('articles', () => {
  it("keeps each file's slug and links its page by it", () => {
    for (const slug of ARTICLE_SLUGS) {
      const article = getArticle({ slug });

      expect(article.slug).toBe(slug);
      expect(article.href).toBe(`/writing/${slug}`);
    }
  });

  it('lists every article once, newest first', () => {
    const dates = articles.map(({ date }) => date);

    expect(new Set(ARTICLE_SLUGS).size).toBe(articles.length);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(articles[0]?.slug).toBe(
      'refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles',
    );
  });

  it("returns the slugs' articles in their order", () => {
    expect(
      getArticles({
        slugs: [
          'keys-to-an-accessibility-mindset',
          'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
        ],
      }).map(({ slug }) => slug),
    ).toEqual([
      'keys-to-an-accessibility-mindset',
      'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
    ]);
  });

  it('gives every article a valid date, a summary, a body and a reading time', () => {
    for (const article of articles) {
      expect(article.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.summary).not.toBe('');
      expect(article.body.length).toBeGreaterThan(0);
      expect(article.readingMinutes).toBeGreaterThanOrEqual(1);
    }
  });

  it('sums up every article in three or four short points (article C1)', () => {
    for (const { keyPoints = [] } of articles) {
      expect([3, 4]).toContain(new Set(keyPoints).size);
      expect(Math.max(...keyPoints.map(({ length }) => length))).toBeLessThan(
        90,
      );
    }
  });

  it("links every publication's original over HTTPS", () => {
    for (const { publication } of articles) {
      if (publication) {
        expect(publication.href).toMatch(/^https:\/\//);
      }
    }
  });

  it('keeps each history newest first, one update a day, every change once (article D26)', () => {
    for (const { updates = [] } of articles) {
      const dates = updates.map(({ date }) => date);
      const ids = updates.flatMap(({ changes }) => changes.map(({ id }) => id));

      expect(dates).toEqual([...new Set(dates)].sort().reverse());
      expect(new Set(ids).size).toBe(ids.length);

      for (const { changes, date, summary } of updates) {
        expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(summary).not.toBe('');
        expect(changes.length).toBeGreaterThan(0);
      }
    }
  });

  it("shows only its updates' changes in its notes, each once (article D28)", () => {
    for (const article of articles) {
      expect(() => placeBlocks(article)).not.toThrow();
    }
  });

  it("shows the fluid typography article's 2021 update, before its Safari passage (article C6)", () => {
    const { body, updates } = getArticle({
      slug: 'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
    });
    const noteIndex = body.findIndex((block) => block.kind === 'note');

    expect(updates).toHaveLength(1);
    expect(updates?.[0]).toMatchObject({
      date: '2021-03-21',
      isSignificant: false,
    });
    expect(updates?.[0]?.changes[0]?.sources).toEqual([]);
    expect(body[noteIndex - 1]).toMatchObject({ kind: 'heading', level: 2 });
    expect(JSON.stringify(body)).not.toContain('Update 21.3.21');
  });

  it('leaves the other eleven articles without updates', () => {
    expect(
      articles
        .filter(({ updates }) => updates !== undefined)
        .map(({ slug }) => slug),
    ).toEqual(['fluid-typography-with-css-clamp-is-my-new-favorite-thing']);
  });

  it('starts every body heading at h2, under the page title', () => {
    for (const { body } of articles) {
      for (const block of body) {
        if (block.kind === 'heading') {
          expect(block.level).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });
});

describe('getReadingMinutes', () => {
  it('rounds up, so a short article reads as 1 minute', () => {
    expect(
      getReadingMinutes({
        body: [{ kind: 'paragraph', text: [{ kind: 'text', text: 'Hi.' }] }],
      }),
    ).toBe(1);
  });

  it('counts prose but not code', () => {
    const body: ArticleBlock[] = [
      { kind: 'heading', level: 2, text: words(WORDS_PER_MINUTE) },
      {
        kind: 'list',
        ordered: false,
        items: [{ text: [{ kind: 'text', text: words(WORDS_PER_MINUTE) }] }],
      },
      { code: words(WORDS_PER_MINUTE * 10), kind: 'code', language: 'css' },
    ];

    expect(getReadingMinutes({ body })).toBe(2);
  });
});
