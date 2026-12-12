import { getBook } from '@portfolio-content/books';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BookFeature } from './BookFeature';

describe('BookFeature', () => {
  it('shows a published book with its cover, facts and stores', () => {
    const book = getBook({ slug: 'the-mines' });
    render(<BookFeature book={book} />);

    expect(screen.getByRole('article', { name: 'The Mines' })).toBeDefined();
    expect(screen.getByAltText(book.cover?.alt ?? '')).toBeDefined();
    expect(screen.getByText('Horror novel')).toBeDefined();
    expect(
      screen.getAllByRole('definition').map(({ textContent }) => textContent),
    ).toEqual(['2019', '300', 'Paperback, Kindle']);
    expect(
      screen.getByRole('link', { name: 'Buy on Amazon: The Mines' }),
    ).toBeDefined();
    expect(
      screen.getByRole('link', { name: 'Goodreads: The Mines' }),
    ).toBeDefined();
  });

  it('shows a hook the synopsis repeats only once (writing D14)', () => {
    const book = getBook({ slug: 'the-mines' });
    render(<BookFeature book={book} />);

    expect(book.synopsis).toContain(book.hook);
    expect(screen.getAllByText(book.hook ?? '')).toHaveLength(1);
  });

  it('shows only what an unpublished book has', () => {
    render(<BookFeature book={getBook({ slug: 'digging-up-the-dark' })} />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(
      screen.getByText('Cover coming soon').closest('[aria-hidden="true"]'),
    ).not.toBeNull();
    expect(screen.getByText('In developmental edit')).toBeDefined();
    expect(screen.getByText('Horror, Slasher')).toBeDefined();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('leaves no gap for a synopsis that is not written yet', () => {
    const book = getBook({ slug: 'digging-up-the-dark' });
    const { container } = render(
      <BookFeature book={{ ...book, synopsis: [] }} />,
    );

    expect(container.querySelector('div:empty')).toBeNull();
  });

  it('follows an unpublished book on Goodreads', () => {
    render(
      <BookFeature
        book={{
          ...getBook({ slug: 'digging-up-the-dark' }),
          links: { goodreads: 'https://www.goodreads.com/book/show/1' },
        }}
      />,
    );

    expect(
      screen.getByRole('link', {
        name: 'Follow on Goodreads: Digging Up The Dark',
      }),
    ).toBeDefined();
  });
});
