import { describe, expect, it } from 'vitest';

import { renderAbout } from './about';
import { renderAccessibility } from './accessibility';
import { renderHome } from './home';
import { getMarkdownPage, markdownPageEntries, markdownPages } from './pages';
import { renderSpeaking } from './speaking';

describe('markdownPages', () => {
  it('registers Home as index → /', () => {
    expect(markdownPages.index).toEqual({
      path: '/',
      render: renderHome,
      title: 'Home',
    });
  });

  it('registers About as about → /about (about D12)', () => {
    expect(markdownPages.about).toEqual({
      path: '/about',
      render: renderAbout,
      title: 'About',
    });
  });

  it('registers Speaking as speaking → /speaking (speaking D17)', () => {
    expect(markdownPages.speaking).toEqual({
      path: '/speaking',
      render: renderSpeaking,
      title: 'Speaking',
    });
  });

  it('registers Accessibility as accessibility → /accessibility (accessibility D9)', () => {
    expect(markdownPages.accessibility).toEqual({
      path: '/accessibility',
      render: renderAccessibility,
      title: 'Accessibility',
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
      expect.objectContaining({
        markdownPath: '/about.md',
        path: '/about',
        segments: ['about'],
        slug: 'about',
      }),
      expect.objectContaining({
        markdownPath: '/speaking.md',
        path: '/speaking',
        segments: ['speaking'],
        slug: 'speaking',
      }),
      expect.objectContaining({
        markdownPath: '/accessibility.md',
        path: '/accessibility',
        segments: ['accessibility'],
        slug: 'accessibility',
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
    expect(getMarkdownPage({ segments: ['about'] })?.title).toBe('About');
    expect(getMarkdownPage({ segments: ['speaking'] })?.title).toBe('Speaking');
    expect(getMarkdownPage({ segments: ['accessibility'] })?.title).toBe(
      'Accessibility',
    );
  });

  it('returns undefined for any other slug', () => {
    expect(getMarkdownPage({ segments: ['nope'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['index', 'extra'] })).toBeUndefined();
    expect(getMarkdownPage({ segments: ['constructor'] })).toBeUndefined();
  });
});
