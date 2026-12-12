import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Pagination } from './Pagination';
import type { PaginationProps } from './Pagination.types';

function renderPagination(
  props: Pick<PaginationProps, 'currentPage' | 'pageCount'>,
) {
  return render(
    <Pagination
      {...props}
      getHref={({ page }) => `/list/${String(page)}`}
      label="List pages"
      newerLabel="Newer"
      olderLabel="Older"
    />,
  );
}

describe('Pagination', () => {
  it('links every page by name and marks the current one', () => {
    renderPagination({ currentPage: 2, pageCount: 3 });

    expect(
      screen.getByRole('navigation', { name: 'List pages' }),
    ).toBeDefined();
    expect(
      screen.getAllByRole('link', { name: /^Page/ }).map((page) => ({
        current: page.getAttribute('aria-current'),
        href: page.getAttribute('href'),
      })),
    ).toEqual([
      { current: null, href: '/list/1' },
      { current: 'page', href: '/list/2' },
      { current: null, href: '/list/3' },
    ]);
    expect(screen.getByText('Page 2 of 3')).toBeDefined();
  });

  it('links the pages either side', () => {
    renderPagination({ currentPage: 2, pageCount: 3 });

    const newer = screen.getByRole('link', { name: 'Newer' });
    const older = screen.getByRole('link', { name: 'Older' });

    expect(newer.getAttribute('href')).toBe('/list/1');
    expect(newer.getAttribute('rel')).toBe('prev');
    expect(older.getAttribute('href')).toBe('/list/3');
    expect(older.getAttribute('rel')).toBe('next');
  });

  it('leaves out Newer on the first page and Older on the last', () => {
    const { unmount } = renderPagination({ currentPage: 1, pageCount: 2 });
    expect(screen.queryByRole('link', { name: 'Newer' })).toBeNull();
    unmount();

    renderPagination({ currentPage: 2, pageCount: 2 });
    expect(screen.queryByRole('link', { name: 'Older' })).toBeNull();
  });

  it('renders nothing for a single page', () => {
    const { container } = renderPagination({ currentPage: 1, pageCount: 1 });

    expect(container.innerHTML).toBe('');
  });
});
