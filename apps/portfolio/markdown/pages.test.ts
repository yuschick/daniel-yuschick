import { articles } from '@portfolio-content/articles';
import { caseStudies } from '@portfolio-content/case-studies';
import { describe, expect, it } from 'vitest';

import { renderAbout } from './about';
import { renderAccessibility } from './accessibility';
import { renderContact } from './contact';
import { renderHome } from './home';
import { renderMediaKit } from './media-kit';
import { getMarkdownPage, markdownPageEntries, markdownPages } from './pages';
import { renderSpeaking } from './speaking';
import { renderWork } from './work';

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

  it('registers Media kit as media-kit → /media-kit (media-kit D13)', () => {
    expect(markdownPages['media-kit']).toEqual({
      path: '/media-kit',
      render: renderMediaKit,
      title: 'Media kit',
    });
  });

  it('registers Work as work → /work (work D10)', () => {
    expect(markdownPages.work).toEqual({
      path: '/work',
      render: renderWork,
      title: 'Work',
    });
  });

  it('registers Contact as contact → /contact (contact D20)', () => {
    expect(markdownPages.contact).toEqual({
      path: '/contact',
      render: renderContact,
      title: 'Contact',
    });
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

  it('lists each slug with its segments and twin path', () => {
    // The case studies and the articles are checked above
    expect(
      markdownPageEntries.filter(
        ({ path }) =>
          !path.startsWith('/work/case-studies/') &&
          !articles.some(({ href }) => href === path),
      ),
    ).toEqual([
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
      expect.objectContaining({
        markdownPath: '/media-kit.md',
        path: '/media-kit',
        segments: ['media-kit'],
        slug: 'media-kit',
      }),
      expect.objectContaining({
        markdownPath: '/work.md',
        path: '/work',
        segments: ['work'],
        slug: 'work',
      }),
      expect.objectContaining({
        markdownPath: '/writing.md',
        path: '/writing',
        segments: ['writing'],
        slug: 'writing',
      }),
      expect.objectContaining({
        markdownPath: '/writing/books.md',
        path: '/writing/books',
        segments: ['writing', 'books'],
        slug: 'writing/books',
      }),
      expect.objectContaining({
        markdownPath: '/contact.md',
        path: '/contact',
        segments: ['contact'],
        slug: 'contact',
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
