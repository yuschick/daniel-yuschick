import { describe, expect, it } from 'vitest';

import type { ArticleBlock } from './article.types';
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
