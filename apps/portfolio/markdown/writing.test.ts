import { articles } from '@portfolio-content/articles';
import { books, bookSynopsis } from '@portfolio-content/books';
import { writing } from '@portfolio-content/writing';
import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';
import { link } from './link';
import { renderWriting, renderWritingBooks } from './writing';

/** Every line that starts with `#`, as written. */
function headingsOf(markdown: string): string[] {
  return markdown.split('\n').filter((line) => line.startsWith('#'));
}

describe('renderWriting', () => {
  const markdown = renderWriting();

  it('lists every article as a linked heading, unpaged (writing D16)', () => {
    expect(headingsOf(markdown)).toEqual([
      `# ${escapeMarkdown(writing.intro.title)}`,
      `## ${escapeMarkdown(writing.articles.title)}`,
      ...articles.map(
        ({ href, title }) => `### ${link({ href, label: title })}`,
      ),
    ]);
  });

  it("holds every summary and every original's link", () => {
    for (const { publication, summary } of articles) {
      expect(markdown).toContain(escapeMarkdown(summary));

      if (publication) {
        expect(markdown).toContain(
          link({
            href: publication.href,
            label: `Read on ${publication.name}`,
          }),
        );
      }
    }
  });

  it('holds the intro, its call to action and the link to the books', () => {
    const { intro, navigation } = writing;

    expect(markdown).toContain(escapeMarkdown(intro.lede));
    expect(markdown).toContain(link(intro.cta));
    expect(markdown).toContain(link(navigation.books));
  });
});

describe('renderWritingBooks', () => {
  const markdown = renderWritingBooks();

  it('lists every shown book', () => {
    expect(headingsOf(markdown)).toEqual([
      `# ${escapeMarkdown(writing.intro.title)}`,
      `## ${escapeMarkdown(writing.books.title)}`,
      ...books.map(({ title }) => `### ${escapeMarkdown(title)}`),
    ]);
  });

  it('holds every synopsis and every link a book has', () => {
    for (const book of books) {
      for (const paragraph of bookSynopsis({ book })) {
        expect(markdown).toContain(escapeMarkdown(paragraph));
      }
      const { amazon, goodreads } = book.links;

      for (const href of [amazon, goodreads]) {
        expect(href === undefined || markdown.includes(`(${href})`)).toBe(true);
      }
    }
  });
});
