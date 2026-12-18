import { articleUrl } from '@portfolio-content/article-page';
import { articles, getDateModified } from '@portfolio-content/articles';
import { describe, expect, it } from 'vitest';

import sitemap from './sitemap';

describe('sitemap', () => {
  it('dates each article by its newest update, or its publishing (article D33)', () => {
    const own = articles.filter(({ publication }) => publication === undefined);

    expect(own.length).toBeGreaterThan(0);

    for (const article of own) {
      expect(sitemap()).toContainEqual({
        lastModified: getDateModified(article) ?? article.date,
        url: articleUrl({ article }),
      });
    }
  });

  it('lists the updated clamp() article by its update', () => {
    expect(sitemap()).toContainEqual({
      lastModified: '2021-03-21',
      url: expect.stringContaining('fluid-typography') as string,
    });
  });
});
