import { articles } from '@portfolio-content/articles';
import { markdownPageEntries } from '@portfolio-markdown/pages';
import { describe, expect, it } from 'vitest';

import { pageMetadata } from './pageMetadata';

describe('pageMetadata', () => {
  it('describes a page, with its own URL as the canonical one', () => {
    expect(pageMetadata({ slug: 'about' })).toEqual({
      alternates: {
        canonical: '/about',
        types: { 'text/markdown': '/about.md' },
      },
      description: expect.stringContaining('Helsinki') as string,
      title: 'About',
    });
  });

  it('points a republished article at the original (article D3)', () => {
    for (const { href, publication, slug } of articles) {
      expect(
        pageMetadata({ slug: `writing/${slug}` }).alternates?.canonical,
      ).toBe(publication?.href ?? href);
    }
  });

  it('gives no two pages the same title or description', () => {
    const titles = markdownPageEntries.map(({ title }) => title);
    const descriptions = markdownPageEntries.map(
      ({ description }) => description,
    );

    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
