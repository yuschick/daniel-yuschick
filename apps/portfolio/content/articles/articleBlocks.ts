import type { ArticleBlock, CodeLanguage } from './article.types';

/** How each language reads in a code block's header. */
const LANGUAGE_LABELS = {
  bash: 'Bash',
  css: 'CSS',
  html: 'HTML',
  js: 'JavaScript',
  json: 'JSON',
  jsx: 'JSX',
  ts: 'TypeScript',
  tsx: 'TSX',
} satisfies Record<CodeLanguage, string>;

export interface LanguageLabelOptions {
  language: CodeLanguage;
}

/** @returns A language's display name, such as "TSX". */
export function languageLabel({ language }: LanguageLabelOptions): string {
  return LANGUAGE_LABELS[language];
}

/** A body block with what its page needs to place it. */
export interface PlacedBlock {
  block: ArticleBlock;
  /** Its place among the article's blocks of its kind, from 1. */
  count: number;
  /** A heading's `id`, or the block's kind and count. Unique in the article. */
  id: string;
}

export interface PlaceBlocksOptions {
  body: ArticleBlock[];
}

/** A heading's text as an `id`: "Me, Myself And UI" is `me-myself-and-ui`. */
function toId(text: string): string {
  return text
    .normalize('NFKD')
    .replaceAll(/\p{M}/gu, '')
    .replaceAll(/[’']/g, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');
}

/**
 * Gives each heading a stable `id` from its text, numbering a repeat, and
 * every other block one from its kind and place (article D13, D18).
 *
 * @returns The blocks, in order.
 */
export function placeBlocks({ body }: PlaceBlocksOptions): PlacedBlock[] {
  const kindCounts = new Map<string, number>();
  const idCounts = new Map<string, number>();

  return body.map((block) => {
    const count = (kindCounts.get(block.kind) ?? 0) + 1;
    kindCounts.set(block.kind, count);

    if (block.kind !== 'heading') {
      return { block, count, id: `${block.kind}-block-${String(count)}` };
    }

    const base = toId(block.text);
    const repeat = (idCounts.get(base) ?? 0) + 1;
    idCounts.set(base, repeat);

    return {
      block,
      count,
      id: repeat === 1 ? base : `${base}-${String(repeat)}`,
    };
  });
}

/** One entry of the contents list. */
export interface ContentsItem {
  id: string;
  title: string;
}

/** The fewest `h2`s worth a contents list (article D4). */
const MINIMUM_CONTENTS = 3;

/**
 * The article's `h2`s, for its contents list.
 *
 * @returns The items, or none when there are too few to need a list.
 */
export function getContents({ body }: PlaceBlocksOptions): ContentsItem[] {
  const items = placeBlocks({ body }).flatMap(({ block, id }) =>
    block.kind === 'heading' && block.level === 2
      ? [{ id, title: block.text }]
      : [],
  );

  return items.length < MINIMUM_CONTENTS ? [] : items;
}
