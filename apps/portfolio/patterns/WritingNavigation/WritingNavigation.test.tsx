import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { WritingNavigation } from './WritingNavigation';

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }));

const navigation = (
  <WritingNavigation
    articles={{ href: '/writing', label: 'Articles' }}
    books={{ href: '/writing/books', label: 'Books' }}
    label="Writing"
  />
);

function currentOf(name: string): string | null {
  return screen.getByRole('link', { name }).getAttribute('aria-current');
}

afterEach(() => {
  window.location.hash = '';
});

describe('WritingNavigation', () => {
  it.each([
    { articles: 'page', books: null, pathname: '/writing' },
    { articles: 'true', books: null, pathname: '/writing/page/2' },
    { articles: null, books: 'page', pathname: '/writing/books' },
  ])(
    'marks one item current on $pathname (writing D4)',
    ({ articles, books, pathname }) => {
      vi.mocked(usePathname).mockReturnValue(pathname);
      render(navigation);

      expect(screen.getByRole('navigation', { name: 'Writing' })).toBeDefined();
      expect(currentOf('Articles')).toBe(articles);
      expect(currentOf('Books')).toBe(books);
    },
  );

  it("focuses the fragment's target when the path changes (writing D7)", () => {
    const page = (
      <>
        {navigation}
        <h2 id="articles" tabIndex={-1}>
          Articles
        </h2>
      </>
    );
    vi.mocked(usePathname).mockReturnValue('/writing');
    const { rerender } = render(page);

    expect(document.activeElement).toBe(document.body);

    window.location.hash = '#articles';
    vi.mocked(usePathname).mockReturnValue('/writing/page/2');
    rerender(<>{page}</>);

    expect(document.activeElement).toBe(
      screen.getByRole('heading', { name: 'Articles' }),
    );
  });

  it('leaves focus on the clicked link without a fragment (writing D8)', () => {
    vi.mocked(usePathname).mockReturnValue('/writing');
    const { rerender } = render(<>{navigation}</>);
    const books = screen.getByRole('link', { name: 'Books' });
    books.focus();

    vi.mocked(usePathname).mockReturnValue('/writing/books');
    rerender(<>{navigation}</>);

    expect(document.activeElement?.textContent).toBe('Books');

    const articles = screen.getByRole('link', { name: 'Articles' });
    articles.focus();

    vi.mocked(usePathname).mockReturnValue('/writing');
    rerender(<>{navigation}</>);

    expect(document.activeElement).toBe(articles);
  });
});
