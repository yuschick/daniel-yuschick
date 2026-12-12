import { describe, expect, it } from 'vitest';

import { ARTICLE_SLUGS, articles } from './articles';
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
  it('counts the articles and names their tags in its description (D18)', () => {
    expect(writing.articles.description).toBe(
      '12 articles on accessibility, CSS, design systems, HTML and React',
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

  it('shows the logo of every publication an article ran in (D15)', () => {
    const names = writing.publishedIn.logos.map(({ name }) => name);

    for (const { publication } of articles) {
      if (publication) {
        expect(names).toContain(publication.name);
      }
    }
  });
});
