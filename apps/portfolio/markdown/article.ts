import {
  articlePage,
  updateMissingFromOriginal,
} from '@portfolio-content/article-page';
import {
  type ArticleEntry,
  type ArticleImage,
  type ArticleList,
  getAdjacentArticles,
  getLatestUpdate,
  type PlacedBlock,
  type PlacedNote,
  placeBlocks,
  tagLabels,
} from '@portfolio-content/articles';
import { embedText } from '@portfolio-content/embeds';
import {
  BUILD_DATE,
  getLatestRecording,
  talks,
} from '@portfolio-content/events';
import { labels } from '@portfolio-content/home';
import {
  readingTime,
  writing,
  writingLabels,
} from '@portfolio-content/writing';
import { formatDate } from '@portfolio-utils/formatDate';

import { codeFence } from './code';
import { heading } from './heading';
import { image } from './image';
import { link } from './link';
import { linkList } from './linkList';
import { list } from './list';
import { paragraph } from './paragraph';
import { richText } from './richText';
import { sectionBlocks } from './sectionBlocks';
import { table } from './table';

/** An image, then its caption when it has one. */
function imageBlocks({ alt, caption, src }: ArticleImage): string[] {
  return [
    image({ alt, src: src.src }),
    ...(caption === undefined ? [] : [paragraph({ text: caption })]),
  ];
}

/** A list, with any list nested under an item indented by it. */
function listMarkdown({
  items,
  ordered,
}: Pick<ArticleList, 'items' | 'ordered'>): string {
  return list({
    items: items.map(({ children, text }) =>
      [richText({ text }), ...(children ? [listMarkdown(children)] : [])].join(
        '\n',
      ),
    ),
    ordered,
  });
}

/** Quotes Markdown blocks, as one blockquote with a quoted blank line between them. */
function blockquote(blocks: string[]): string {
  return blocks
    .map((text) => `> ${text.replaceAll('\n', '\n> ')}`)
    .join('\n>\n');
}

/** "Updated 14 Dec 2026", an update's title in the Callout and in its notes. */
function updatedOn(date: string): string {
  return `${articlePage.update.updated} ${formatDate({ iso: date, style: 'medium' })}`;
}

/**
 * A note as a blockquote that starts with its title and date, then its text
 * and sources, and its code as a fence after it (article D35).
 */
function noteBlocks({ change, date }: PlacedNote): string[] {
  const { code, sources, text, title } = change;

  return [
    blockquote([
      richText({
        text: [
          { kind: 'strong', text: title },
          { kind: 'text', text: ` · ${updatedOn(date)}` },
        ],
      }),
      ...text.map((paragraphText) => richText({ text: paragraphText })),
      ...(sources.length === 0
        ? []
        : [`${articlePage.update.sources}: ${sources.map(link).join(', ')}`]),
    ]),
    ...(code === undefined
      ? []
      : [codeFence({ language: code.language, text: code.code })]),
  ];
}

/** The latest update, as a paragraph where the page has its Callout (article D35). */
function updateBlocks({ publication, updates }: ArticleEntry): string[] {
  const update = getLatestUpdate({ updates });

  if (update === undefined) {
    return [];
  }

  return [
    paragraph({
      text: [
        `${updatedOn(update.date)}: ${update.summary}`,
        ...(publication ? [updateMissingFromOriginal({ publication })] : []),
      ].join(' '),
    }),
  ];
}

/** One block of the body, as Markdown blocks (article D25). */
function bodyBlocks({ block, note }: PlacedBlock): string[] {
  switch (block.kind) {
    case 'code':
      return [codeFence({ language: block.language, text: block.code })];
    case 'divider':
      return ['---'];
    case 'embed':
      return [
        `${embedText[block.provider].eyebrow}: ${link({ href: block.href, label: block.title })}`,
      ];
    case 'heading':
      return [heading({ level: block.level, text: block.text })];
    case 'image':
      return Array.isArray(block.image)
        ? block.image.flatMap(imageBlocks)
        : imageBlocks(block.image);
    case 'list':
      return [listMarkdown(block)];
    case 'note':
      return note === undefined ? [] : noteBlocks(note);
    case 'paragraph':
      return [richText({ text: block.text })];
    case 'quote':
      // A pulled line stands out on the page, and only a quotation has a source (D19)
      return [
        blockquote([
          ...block.paragraphs.map((text) => richText({ text })),
          ...(block.attribution === undefined
            ? []
            : [paragraph({ text: `— ${block.attribution}` })]),
        ]),
      ];
    case 'table':
      return [
        table({
          head: block.head.map((text) => richText({ text })),
          rows: block.rows.map((row) => row.map((text) => richText({ text }))),
        }),
      ];
    case 'video':
      return [
        `Video: ${link({ href: block.src, label: block.caption })}`,
        paragraph({ text: block.description }),
      ];
  }
}

/** The talk band, when the article's talk has a recording (D22). */
function talkBlocks({ relatedTalk }: ArticleEntry): string[] {
  const recording =
    relatedTalk === undefined
      ? undefined
      : getLatestRecording({ now: BUILD_DATE, talkId: relatedTalk });

  if (recording === undefined) {
    return [];
  }

  const { date, event, talkId, videoHref } = recording;

  return sectionBlocks({
    content: [
      heading({ level: 3, text: talks[talkId].title }),
      paragraph({
        text: `${event.name} · ${formatDate({ iso: date, style: 'medium' })}`,
      }),
      linkList({ links: [{ href: videoHref, label: articlePage.talk.watch }] }),
    ],
    section: articlePage.talk,
  });
}

export interface RenderArticleOptions {
  article: ArticleEntry;
}

/**
 * Renders an article's Markdown twin from the same file as its page, every
 * block in order, naming the original (article D25).
 *
 * @returns The Markdown document.
 */
export function renderArticle({ article }: RenderArticleOptions): string {
  const { date, keyPoints, publication, slug, summary, tags, title } = article;
  const { newer, older } = getAdjacentArticles({ slug });

  const blocks = [
    heading({ level: 1, text: title }),
    // The breadcrumbs' one link above the page
    linkList({ links: [{ href: '/writing', label: writing.intro.eyebrow }] }),
    paragraph({ text: summary }),
    paragraph({
      text: `${formatDate({ iso: date, style: 'medium' })} · ${readingTime(article)}`,
    }),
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
    ...updateBlocks(article),
    ...(keyPoints === undefined
      ? []
      : [
          paragraph({ text: labels.keyPoints }),
          list({ items: keyPoints.map((text) => paragraph({ text })) }),
        ]),

    ...placeBlocks(article).flatMap(bodyBlocks),

    ...talkBlocks(article),

    ...sectionBlocks({
      content: [
        linkList({
          links: [
            {
              href: newer?.href,
              label: `${writingLabels.newer}: ${newer?.title ?? ''}`,
            },
            {
              href: older?.href,
              label: `${writingLabels.older}: ${older?.title ?? ''}`,
            },
          ],
        }),
      ],
      section: articlePage.commission,
    }),
  ];

  return `${blocks.filter((block) => block !== '').join('\n\n')}\n`;
}
