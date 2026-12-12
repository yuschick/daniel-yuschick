import type { BookContent, BookStatus } from './book.types';

export interface BookDetailsOptions {
  book: BookContent;
}

/** One row of a book's facts. */
export interface BookFact {
  description: string;
  term: string;
}

/** An unpublished book's status, as its facts word it. */
const STATUS_TEXT = {
  'developmental-edit': 'Developmental edit',
  'developmental-edit-paused': 'Paused — Developmental edit',
} satisfies Record<Exclude<BookStatus, 'published'>, string>;

/** An unpublished book's status, as the line above its title words it. */
const STATUS_EYEBROW = {
  'developmental-edit': 'In developmental edit',
  'developmental-edit-paused': 'Paused — Developmental edit',
} satisfies Record<Exclude<BookStatus, 'published'>, string>;

/**
 * The line above a book's title: what it is once it's published, and where
 * it stands until then.
 *
 * @returns Such as "Horror novel" or "In developmental edit".
 */
export function bookEyebrow({ book }: BookDetailsOptions): string {
  if (book.status !== 'published') {
    return STATUS_EYEBROW[book.status];
  }

  return [book.facts.genres[0], 'novel'].filter(Boolean).join(' ');
}

/**
 * The facts a book's list shows: how it was published, or its status and
 * genres until it is. A fact that isn't known yet is left out.
 *
 * @returns The rows, in order.
 */
export function bookFacts({ book }: BookDetailsOptions): BookFact[] {
  const { formats = [], genres, pages, published } = book.facts;

  const facts: BookFact[] =
    book.status === 'published'
      ? [
          { description: published?.slice(0, 4) ?? '', term: 'Published' },
          {
            description: pages === undefined ? '' : String(pages),
            term: 'Pages',
          },
          { description: formats.join(', '), term: 'Formats' },
        ]
      : [
          { description: STATUS_TEXT[book.status], term: 'Status' },
          {
            description: genres.join(', '),
            term: genres.length > 1 ? 'Genres' : 'Genre',
          },
        ];

  return facts.filter(({ description }) => description !== '');
}

/**
 * The synopsis without the hook, which the book shows above it (writing D14).
 *
 * @returns The paragraphs, in order.
 */
export function bookSynopsis({ book }: BookDetailsOptions): string[] {
  return book.synopsis.filter((paragraph) => paragraph !== book.hook);
}
