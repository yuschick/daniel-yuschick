import type { BookContent, BookEntry, BookSlug } from './book.types';
import { diggingUpTheDark } from './digging-up-the-dark';
import { theMines } from './the-mines';
import { withTheDevilIRest } from './with-the-devil-i-rest';

/**
 * Every book by its slug. The type makes a slug without a file, or a file
 * without a slug, fail to compile.
 */
const booksBySlug = {
  'digging-up-the-dark': diggingUpTheDark,
  'the-mines': theMines,
  'with-the-devil-i-rest': withTheDevilIRest,
} satisfies Record<BookSlug, BookContent>;

/**
 * The books the site shows, in Writing's order: published first, then by how
 * far along they are. With The Devil I Rest has a file but isn't shown yet.
 */
export const BOOK_SLUGS = [
  'the-mines',
  'digging-up-the-dark',
] as const satisfies readonly BookSlug[];

export interface GetBookOptions {
  slug: BookSlug;
}

/**
 * One book, with its page's `href`, which comes from its slug alone.
 *
 * @returns The book.
 */
export function getBook({ slug }: GetBookOptions): BookEntry {
  return {
    ...booksBySlug[slug],
    href: `/writing/books/${slug}`,
  };
}

export interface GetBooksOptions {
  /** The books to show, in the order to show them. */
  slugs: readonly BookSlug[];
}

/**
 * Several books.
 *
 * @returns The books, in the slugs' order.
 */
export function getBooks({ slugs }: GetBooksOptions): BookEntry[] {
  return slugs.map((slug) => getBook({ slug }));
}

/** Every shown book, in Writing's order. */
export const books: BookEntry[] = getBooks({ slugs: BOOK_SLUGS });
