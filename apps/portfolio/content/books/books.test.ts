import { describe, expect, it } from 'vitest';

import { BOOK_SLUGS, books, getBook, getBooks } from './books';

describe('books', () => {
  it("keeps each file's slug and links its page by it", () => {
    for (const slug of BOOK_SLUGS) {
      const book = getBook({ slug });

      expect(book.slug).toBe(slug);
      expect(book.href).toBe(`/writing/books/${slug}`);
    }
  });

  it("lists the shown books once, in Writing's order", () => {
    expect(books.map(({ slug }) => slug)).toEqual([
      'the-mines',
      'digging-up-the-dark',
      'with-the-devil-i-rest',
    ]);
  });

  it("returns the slugs' books in their order", () => {
    expect(
      getBooks({ slugs: ['digging-up-the-dark', 'the-mines'] }).map(
        ({ slug }) => slug,
      ),
    ).toEqual(['digging-up-the-dark', 'the-mines']);
  });

  it('gives a published book its cover, synopsis and links', () => {
    for (const book of books.filter(({ status }) => status === 'published')) {
      expect(book.cover?.alt).toBeTruthy();
      expect(book.synopsis.length).toBeGreaterThan(0);
      expect(book.links.amazon).toMatch(/^https:\/\//);
      expect(book.links.goodreads).toMatch(/^https:\/\//);
    }
  });
});
