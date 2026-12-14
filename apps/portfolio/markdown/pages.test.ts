import { globSync } from 'node:fs';
import { dirname } from 'node:path';

import { articles } from '@portfolio-content/articles';
import { caseStudies } from '@portfolio-content/case-studies';
import { describe, expect, it } from 'vitest';

import { getMarkdownPage, markdownPageEntries } from './pages';

describe('markdownPages', () => {
  it('registers every page in app/, so none ships without a twin', () => {
    const paths = globSync('app/**/page.tsx')
      // A route group's folder isn't in the URL, and a dynamic route's pages are checked below
      .map((file) => dirname(file).replaceAll(/^app|\/\(\w+\)/g, '') || '/')
      .filter((path) => !path.includes('['));

    expect(paths.length).toBeGreaterThan(0);
    expect(markdownPageEntries.map(({ path }) => path)).toEqual(
      expect.arrayContaining(paths),
    );
  });

  it('registers every case study by its path (case-study D10)', () => {
    for (const { href, organization } of caseStudies) {
      const page = getMarkdownPage({ segments: href.slice(1).split('/') });

      expect(page).toMatchObject({
        markdownPath: `${href}.md`,
        path: href,
        title: `${organization} case study`,
      });
      expect(page?.render()).toMatch(new RegExp(`^# ${organization}\n`));
    }
  });

  it('registers every article by its path (article D25)', () => {
    for (const { href, title } of articles) {
      const page = getMarkdownPage({ segments: href.slice(1).split('/') });

      expect(page).toMatchObject({
        markdownPath: `${href}.md`,
        path: href,
        title,
      });
      expect(page?.render()).toMatch(/^# /);
    }
  });

  it('gives nested slugs their segments and twin path', () => {
    expect(getMarkdownPage({ segments: ['writing', 'books'] })).toMatchObject({
      markdownPath: '/writing/books.md',
      path: '/writing/books',
      slug: 'writing/books',
    });
  });

  it.each(markdownPageEntries)(
    'sets $slug with curly apostrophes (home-sections D1)',
    ({ render }) => {
      const copy = render().replaceAll(/```[^]*?```|`[^`]*`/g, '');

      expect(copy).not.toMatch(/\w'\w/);
    },
  );

  it('keys each slug by its HTML path without the leading slash', () => {
    for (const entry of markdownPageEntries) {
      expect(entry.path === '/' ? 'index' : entry.path.slice(1)).toBe(
        entry.slug,
      );
    }
  });
});

describe('getMarkdownPage', () => {
  it('finds a page by its segments', () => {
    expect(getMarkdownPage({ segments: ['index'] })?.title).toBe('Home');
    expect(getMarkdownPage({ segments: ['about'] })?.title).toBe('About');
    expect(getMarkdownPage({ segments: ['speaking'] })?.title).toBe('Speaking');
    expect(getMarkdownPage({ segments: ['accessibility'] })?.title).toBe(
      'Accessibility',
    );
    expect(getMarkdownPage({ segments: ['media-kit'] })?.title).toBe(
      'Media kit',
    );
  });

  it('returns undefined for any other slug', () => {
    expect(getMarkdownPage({ segments: ['nope'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['index', 'extra'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['constructor'] })).toBeUndefined();
  });
});
