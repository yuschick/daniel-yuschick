import type { StaticImageData } from 'next/image';

/** Each book's slug: its file's name, and its page's last URL segment. */
export type BookSlug =
  'digging-up-the-dark' | 'the-mines' | 'with-the-devil-i-rest';

/**
 * Where a book stands. The page words it: "Published", "In developmental
 * edit", "Paused — Developmental edit".
 */
export type BookStatus =
  'developmental-edit' | 'developmental-edit-paused' | 'published';

/** The cover, with its alt text (A11Y-08). */
export interface BookCover {
  alt: string;
  src: StaticImageData;
}

/** The facts the book's list shows. Each is left out until it's known. */
export interface BookFacts {
  /** Such as "Paperback, Kindle". */
  formats?: string[];
  /** One or more, such as "Horror" or "Thriller", most defining first. */
  genres: string[];
  isbn?: string;
  pages?: number;
  /** An ISO 8601 date: the first edition's publication day. */
  published?: string;
}

/** Where to buy or follow the book. Each is left out until it exists. */
export interface BookLinks {
  /** "Buy on Amazon". */
  amazon?: string;
  /** "Read on Goodreads", or "Follow on Goodreads" before it's published. */
  goodreads?: string;
}

/**
 * One book: the single source for Writing's books, Home and its own page.
 * Only `slug`, `title`, `status` and `facts.genres` are needed, so a book can
 * be listed before it has a cover, a synopsis or links.
 */
export interface BookContent {
  cover?: BookCover;
  facts: BookFacts;
  /** One line that sells it, shown above the synopsis. */
  hook?: string;
  links: BookLinks;
  slug: BookSlug;
  status: BookStatus;
  /** The back-cover copy, one string per paragraph. */
  synopsis: string[];
  title: string;
}

/** A book with its page's `href`, as the registry gives it. */
export interface BookEntry extends BookContent {
  href: `/writing/books/${BookSlug}`;
}
