import { articles, tagLabels } from '@portfolio-content/articles';
import {
  bookEyebrow,
  bookFacts,
  books,
  bookSynopsis,
} from '@portfolio-content/books';
import { labels } from '@portfolio-content/home';
import {
  goodreadsLabel,
  readingTime,
  writing,
  writingLabels,
} from '@portfolio-content/writing';
import { formatDate } from '@portfolio-utils/formatDate';

import { heading } from './heading';
import { link } from './link';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { prose } from './prose';
import { sectionBlocks } from './sectionBlocks';

/** The intro both views share, then links to both views (writing D8). */
function introBlocks(): string[] {
  const { intro, navigation, publishedIn } = writing;

  return [
    heading({ level: 1, text: intro.title }),
    paragraph({ text: intro.eyebrow }),
    paragraph({ text: intro.lede }),
    ...intro.body.map((bodyParagraph) => prose({ paragraph: bodyParagraph })),
    linkList({ links: [intro.cta] }),
    paragraph({ text: publishedIn.label }),
    list({
      items: publishedIn.logos.map(({ name }) => paragraph({ text: name })),
    }),
    linkList({ links: [navigation.articles, navigation.books] }),
  ];
}

function toDocument(blocks: string[]): string {
  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}

/**
 * Renders Writing's Markdown twin: the intro, then every article, since a
 * twin has nothing to page (writing D16).
 *
 * @returns The Markdown document.
 */
export function renderWriting(): string {
  return toDocument([
    ...introBlocks(),
    ...sectionBlocks({
      content: articles.flatMap((article) => {
        const { date, href, publication, summary, tags, title } = article;

        return [
          `### ${link({ href, label: title })}`,
          paragraph({
            text: [
              ...(publication ? [publication.name] : []),
              formatDate({ iso: date, style: 'medium' }),
              readingTime(article),
            ].join(' · '),
          }),
          paragraph({ text: summary }),
          paragraph({
            text: `${writingLabels.topics}: ${tagLabels({ tags }).join(', ')}`,
          }),
          linkList({
            links: publication
              ? [
                  {
                    href: publication.href,
                    label: `${labels.readOn} ${publication.name}`,
                  },
                ]
              : [],
          }),
        ];
      }),
      section: writing.articles,
    }),
  ]);
}

/**
 * Renders the books view's Markdown twin: the intro, then every shown book in
 * full (writing D16).
 *
 * @returns The Markdown document.
 */
export function renderWritingBooks(): string {
  return toDocument([
    ...introBlocks(),
    ...sectionBlocks({
      content: books.flatMap((book) => [
        heading({ level: 3, text: book.title }),
        paragraph({ text: bookEyebrow({ book }) }),
        ...(book.hook === undefined ? [] : [paragraph({ text: book.hook })]),
        ...bookSynopsis({ book }).map((text) => paragraph({ text })),
        list({
          items: bookFacts({ book }).map(({ description, term }) =>
            paragraph({ text: `${term}: ${description}` }),
          ),
        }),
        linkList({
          links: [
            { href: book.links.amazon, label: writingLabels.buyOnAmazon },
            { href: book.links.goodreads, label: goodreadsLabel({ book }) },
          ],
        }),
      ]),
      section: writing.books,
    }),
  ]);
}
