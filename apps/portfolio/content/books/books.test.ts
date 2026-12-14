import { describe, expect, it } from 'vitest';

import { books } from './books';

describe('books', () => {
  it("lists the shown books once, in Writing's order", () => {
    expect(books.map(({ slug }) => slug)).toEqual([
      'the-mines',
      'digging-up-the-dark',
      'with-the-devil-i-rest',
    ]);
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
