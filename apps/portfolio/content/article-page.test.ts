import { describe, expect, it } from 'vitest';

import {
  articleCanonicalUrl,
  articleStructuredData,
  updateMissingFromOriginal,
} from './article-page';
import { articles, getArticle } from './articles';
import { updatedArticle } from './articles/updates.mock';

const published = getArticle({
  slug: 'the-key-to-good-component-design-is-selfishness',
});
const own = getArticle({
  slug: 'fluid-typography-with-css-clamp-is-my-new-favorite-thing',
});

describe('articleCanonicalUrl', () => {
  it('is the original when the article first ran in a publication (article D3)', () => {
    expect(published.publication).toBeDefined();
    expect(articleCanonicalUrl({ article: published })).toBe(
      published.publication?.href,
    );
  });

  it('is this page otherwise', () => {
    expect(articleCanonicalUrl({ article: own })).toBe(
      `https://danielyuschick.com${own.href}`,
    );
  });
});

describe('articleStructuredData', () => {
  it('describes the post with the canonical URL (article D3)', () => {
    expect(
      JSON.parse(articleStructuredData({ article: published })),
    ).toMatchObject({
      '@type': 'BlogPosting',
      datePublished: published.date,
      headline: published.title,
      mainEntityOfPage: published.publication?.href,
    });
  });

  it("can't close its script element", () => {
    const article = { ...own, title: '</script><script>alert(1)' };
    const data = articleStructuredData({ article });

    expect(data).not.toContain('<');
    expect(JSON.parse(data)).toMatchObject({ headline: article.title });
  });
});

describe('articleStructuredData dateModified', () => {
  it("is the newest update's date (article D33)", () => {
    expect(
      JSON.parse(articleStructuredData({ article: updatedArticle })),
    ).toMatchObject({
      datePublished: updatedArticle.date,
      dateModified: '2026-12-14',
    });
  });

  it('is left out of every article never updated', () => {
    for (const article of articles) {
      const data = JSON.parse(articleStructuredData({ article })) as object;

      expect('dateModified' in data).toBe(article.updates !== undefined);
    }
  });
});

describe('updateMissingFromOriginal', () => {
  it('names the publication (article D27)', () => {
    expect(
      updateMissingFromOriginal({ publication: { name: 'Smashing Magazine' } }),
    ).toBe('The original on Smashing Magazine doesn’t have this update.');
  });
});
