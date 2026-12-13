import { describe, expect, it } from 'vitest';

import { articleCanonicalUrl, articleStructuredData } from './article-page';
import { getArticle } from './articles';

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
