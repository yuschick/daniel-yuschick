import type { BookContent } from './book.types';
import { diggingUpTheDark } from './digging-up-the-dark';
import { theMines } from './the-mines';
import { withTheDevilIRest } from './with-the-devil-i-rest';

/**
 * Every book, in Writing's order: published first, then by how far along they
 * are.
 */
export const books: BookContent[] = [
  theMines,
  diggingUpTheDark,
  withTheDevilIRest,
];
