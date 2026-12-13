import { articlePage } from '@portfolio-content/article-page';
import {
  type ArticleBlock,
  type ArticleEntry,
  type ArticleImage,
  type ArticleList,
  getAdjacentArticles,
  tagLabels,
} from '@portfolio-content/articles';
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

/** Where an embed's link goes, as its block on the page says it. */
const EMBED_LABELS = { codepen: 'CodePen demo', vimeo: 'Vimeo video' } as const;

/** One block of the body, as Markdown blocks (article D25). */
function bodyBlocks(block: ArticleBlock): string[] {
  switch (block.kind) {
    case 'code':
      return [codeFence({ language: block.language, text: block.code })];
    case 'divider':
      return ['---'];
    case 'embed':
      return [
        `${EMBED_LABELS[block.provider]}: ${link({ href: block.href, label: block.title })}`,
      ];
    case 'heading':
      return [heading({ level: block.level, text: block.text })];
    case 'image':
      return Array.isArray(block.image)
        ? block.image.flatMap(imageBlocks)
        : imageBlocks(block.image);
    case 'list':
      return [listMarkdown(block)];
    case 'paragraph':
      return [richText({ text: block.text })];
    case 'quote':
      // A pulled line stands out on the page, and only a quotation has a source (D19)
      return [
        [
          ...block.paragraphs.map((text) => richText({ text })),
          ...(block.attribution === undefined
            ? []
            : [paragraph({ text: `— ${block.attribution}` })]),
        ]
          .map((text) => `> ${text.replaceAll('\n', '\n> ')}`)
          .join('\n>\n'),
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
  const { body, date, keyPoints, publication, slug, summary, tags, title } =
    article;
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
    ...(keyPoints === undefined
      ? []
      : [
          paragraph({ text: labels.keyPoints }),
          list({ items: keyPoints.map((text) => paragraph({ text })) }),
        ]),

    ...body.flatMap(bodyBlocks),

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
