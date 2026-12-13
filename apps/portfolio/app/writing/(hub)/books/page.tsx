import { books } from '@portfolio-content/books';
import { writing } from '@portfolio-content/writing';
import { markdownPages } from '@portfolio-markdown/pages';
import { BookFeature } from '@portfolio-patterns/BookFeature';
import { Section } from '@portfolio-patterns/Section';
import { ViewTop } from '@portfolio-patterns/ViewTop';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (writing D16)
  alternates: { types: { 'text/markdown': '/writing/books.md' } },
  description: writing.intro.lede,
  title: markdownPages['writing/books'].title,
};

/** Writing's books view: every shown book, published first (writing D13). */
export default function WritingBooks() {
  return (
    <>
      <ViewTop />
      <Section {...writing.books}>
        <ul role="list">
          {books.map((book) => (
            <BookFeature book={book} key={book.slug} />
          ))}
        </ul>
      </Section>
    </>
  );
}
