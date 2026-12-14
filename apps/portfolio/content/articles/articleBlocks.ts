import type {
  ArticleBlock,
  ArticleChange,
  ArticleChangeWithCode,
  ArticleChangeWithoutCode,
  ArticleUpdate,
} from './article.types';

/**
 * What a note shows: its change, and its update's date (article D28, D29).
 * A change with code also has its code's place among the article's code
 * blocks, from 1, in reading order (article D18).
 */
export type PlacedNote =
  | { change: ArticleChangeWithCode; codeCount: number; date: string }
  | { change: ArticleChangeWithoutCode; codeCount?: never; date: string };

/** A change found in an update, before it's placed. */
interface PlacedChange {
  change: ArticleChange;
  date: string;
}

interface PlaceNoteOptions extends PlacedChange {
  /** Counts one more code block, and returns its place. */
  countCode: () => number;
}

/** A note's change, split by whether it has code, which is then counted (article D18). */
function placeNote({ change, countCode, date }: PlaceNoteOptions): PlacedNote {
  const { code, ...rest } = change;

  return code === undefined
    ? { change: rest, date }
    : { change: { ...rest, code }, codeCount: countCode(), date };
}

/** A note block, with the change it shows found in the article's updates. */
export type PlacedNoteBlock = Extract<ArticleBlock, { kind: 'note' }> & {
  note: PlacedNote;
};

/**
 * A body block as placed: a note always carries its change, so a note
 * can't render without one, and no other kind can carry one (TS-08).
 */
export type PlacedArticleBlock =
  Exclude<ArticleBlock, { kind: 'note' }> | PlacedNoteBlock;

/** A body block with what its page needs to place it. */
export interface PlacedBlock {
  block: PlacedArticleBlock;
  /** Its place among the article's blocks of its kind, from 1. */
  count: number;
  /** A heading's `id`, or the block's kind and count. Unique in the article. */
  id: string;
}

export interface PlaceBlocksOptions {
  body: ArticleBlock[];
  /** The article's updates, which its notes show. */
  updates?: ArticleUpdate[];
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
 * every other block one from its kind and place (article D13, D18). A note
 * gets its change, and its code is counted with the article's other code.
 *
 * @throws When a note's change is in no update, or two notes show the same
 *   change (article D28).
 * @returns The blocks, in order.
 */
export function placeBlocks({
  body,
  updates = [],
}: PlaceBlocksOptions): PlacedBlock[] {
  const kindCounts = new Map<string, number>();
  const idCounts = new Map<string, number>();
  const changes = new Map(
    updates.flatMap(({ changes: updateChanges, date }) =>
      updateChanges.map((change): [string, PlacedChange] => [
        change.id,
        { change, date },
      ]),
    ),
  );
  const shownChanges = new Set<string>();

  const countKind = (kind: string): number => {
    const count = (kindCounts.get(kind) ?? 0) + 1;
    kindCounts.set(kind, count);

    return count;
  };

  return body.map((block) => {
    const count = countKind(block.kind);

    if (block.kind === 'note') {
      const found = changes.get(block.changeId);

      if (found === undefined) {
        throw new Error(
          `A note shows "${block.changeId}", which no update has.`,
        );
      }

      if (shownChanges.has(block.changeId)) {
        throw new Error(`Two notes show "${block.changeId}".`);
      }

      shownChanges.add(block.changeId);

      return {
        block: {
          ...block,
          note: placeNote({ ...found, countCode: () => countKind('code') }),
        },
        count,
        id: `note-block-${String(count)}`,
      };
    }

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
export function getContents({
  body,
  updates,
}: PlaceBlocksOptions): ContentsItem[] {
  const items = placeBlocks({ body, updates }).flatMap(({ block, id }) =>
    block.kind === 'heading' && block.level === 2
      ? [{ id, title: block.text }]
      : [],
  );

  return items.length < MINIMUM_CONTENTS ? [] : items;
}
