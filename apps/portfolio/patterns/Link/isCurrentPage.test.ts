import { describe, expect, it } from 'vitest';

import { isCurrentPage } from './isCurrentPage';

describe('isCurrentPage', () => {
  it('matches a link to the path it points at', () => {
    expect(
      isCurrentPage({ href: '/accessibility', pathname: '/accessibility' }),
    ).toBe(true);
  });

  it.each([
    { href: '/accessibility/', pathname: '/accessibility' },
    { href: '/accessibility', pathname: '/accessibility/' },
  ])('drops one trailing / from $href and $pathname', ({ href, pathname }) => {
    expect(isCurrentPage({ href, pathname })).toBe(true);
  });

  it.each([
    { href: '/accessibility?ref=footer', pathname: '/accessibility' },
    { href: '/accessibility#feedback', pathname: '/accessibility' },
    { href: '/accessibility', pathname: '/accessibility?ref=footer' },
    { href: '/accessibility', pathname: '/accessibility#feedback' },
  ])(
    'drops the query or fragment from $href and $pathname',
    ({ href, pathname }) => {
      expect(isCurrentPage({ href, pathname })).toBe(true);
    },
  );

  it('compares case as written', () => {
    expect(
      isCurrentPage({ href: '/accessibility', pathname: '/Accessibility' }),
    ).toBe(false);
  });

  it('never matches a subpage: a footer link is never an ancestor', () => {
    expect(
      isCurrentPage({
        href: '/accessibility',
        pathname: '/accessibility/more',
      }),
    ).toBe(false);
  });

  it('matches / against /, and nothing else against /', () => {
    expect(isCurrentPage({ href: '/', pathname: '/' })).toBe(true);
    expect(isCurrentPage({ href: '/', pathname: '/accessibility' })).toBe(
      false,
    );
    expect(isCurrentPage({ href: '/accessibility', pathname: '/' })).toBe(
      false,
    );
  });

  it.each([
    'https://github.com/yuschick',
    'mailto:hello@example.com',
    '/rss.xml',
  ])('never matches %s, which is not an app route', (href) => {
    expect(isCurrentPage({ href, pathname: href })).toBe(false);
  });
});
