import { describe, expect, it } from 'vitest';

import { renderHome } from './home';
import { getMarkdownPage, markdownPageEntries, markdownPages } from './pages';

describe('markdownPages', () => {
  it('registers Home as index → /', () => {
    expect(markdownPages.index).toEqual({
      path: '/',
      render: renderHome,
      title: 'Home',
    });
  });

  it('lists each slug with its segments and twin path', () => {
    expect(markdownPageEntries).toEqual([
      expect.objectContaining({
        markdownPath: '/index.md',
        path: '/',
        segments: ['index'],
        slug: 'index',
      }),
    ]);
  });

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
  });

  it('returns undefined for any other slug', () => {
    expect(getMarkdownPage({ segments: ['nope'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['index', 'extra'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['constructor'] })).toBeUndefined();
  });
});
