import { books } from '@portfolio-content/books';
import { writing } from '@portfolio-content/writing';
import { BookFeature } from '@portfolio-patterns/BookFeature';
import { Section } from '@portfolio-patterns/Section';
import { ViewTop } from '@portfolio-patterns/ViewTop';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'writing/books' });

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
