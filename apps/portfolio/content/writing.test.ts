import { describe, expect, it } from 'vitest';

import { ARTICLE_SLUGS, articles } from './articles';
import { sections } from './home';
import {
  ARTICLES_PAGE_COUNT,
  ARTICLES_PER_PAGE,
  articlesPageHref,
  getArticlesPage,
  writing,
} from './writing';

const pages = Array.from(
  { length: ARTICLES_PAGE_COUNT },
  (_page, index) => index + 1,
);

describe('writing', () => {
  it('counts the articles in its description (D1)', () => {
    expect(writing.articles.description).toContain(
      `${String(articles.length)} articles`,
    );
  });

  it('shows every article on exactly one page, newest first (D6)', () => {
    const paged = pages.map((page) => getArticlesPage({ page }));

    expect(paged.flat().map(({ slug }) => slug)).toEqual(ARTICLE_SLUGS);

    for (const page of paged) {
      expect(page.length).toBeGreaterThan(0);
      expect(page.length).toBeLessThanOrEqual(ARTICLES_PER_PAGE);
    }
  });

  it('gives the first page only /writing, and lands every page on the list (D2, D7)', () => {
    expect(articlesPageHref({ page: 1 })).toBe('/writing#articles');
    expect(articlesPageHref({ page: 2 })).toBe('/writing/page/2#articles');
  });

  it("leaves the hub's own paths out of the articles' slugs (D2)", () => {
    const hrefs = articles.map<string>(({ href }) => href);

    expect(hrefs).not.toContain('/writing/books');
    expect(hrefs).not.toContain('/writing/page');
  });

  it('only shows logos Good company shows, and some (D15)', () => {
    expect(writing.publishedIn.logos.length).toBeGreaterThan(0);

    for (const logo of writing.publishedIn.logos) {
      expect(sections['good-company'].logos).toContain(logo);
    }
  });
});
