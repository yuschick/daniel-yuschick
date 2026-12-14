import type { CodeLanguage } from '@portfolio-content/code-languages';
import type { EmbedProvider } from '@portfolio-content/embeds';
import type { ProseSegment } from '@portfolio-patterns/Prose/Prose.types';
import type { StaticImageData } from 'next/image';

import type { TalkId } from '../events';

/** Each article's slug: its file's name, and its page's last URL segment. */
export type ArticleSlug =
  | '5-accessibility-quick-wins-you-can-implement-today'
  | 'a-deep-dive-into-css-individual-transform-properties'
  | 'accessible-web-apps-with-react-typescript-and-allyjs'
  | 'css-logical-properties-are-the-future-of-the-web-and-i18n'
  | 'fluid-typography-with-css-clamp-is-my-new-favorite-thing'
  | 'keys-to-an-accessibility-mindset'
  | 'linting-defensive-and-logical-css-with-stylelint-plugins'
  | 'manage-accessible-design-system-themes-with-css-color-contrast'
  | 'refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles'
  | 'simplify-your-color-palette-with-css-color-mix'
  | 'switching-it-up-with-htmls-latest-control'
  | 'the-key-to-good-component-design-is-selfishness';

/** What an article is about, at a high level. `tags.ts` words each one. */
export type ArticleTag =
  'accessibility' | 'css' | 'design-systems' | 'html' | 'react';

/** The publications an article first ran in. */
export type PublicationName =
  'CSS-Tricks' | 'LogRocket' | 'Smashing Magazine' | 'zeroheight';

/**
 * Where an article first ran: its name, for "Read on {publication}", and the
 * original's URL, which is also the hosted copy's canonical link.
 */
export interface ArticlePublication {
  href: string;
  name: PublicationName;
}

/**
 * One run of an article's text, in reading order. Prose's segments, plus
 * inline code and strong importance, which articles need and Prose doesn't.
 */
export type ArticleInline =
  | ProseSegment
  | { kind: 'code'; text: string }
  | { kind: 'strong'; text: string };

/** A run of text: its inlines, which carry their own spaces. */
export type ArticleText = ArticleInline[];

/** An image in an article, with its alt text (A11Y-08) and an optional caption. */
export interface ArticleImage {
  alt: string;
  caption?: string;
  src: StaticImageData;
}

/** One item of a list: its text, and a list nested under it. */
export interface ArticleListItem {
  children?: ArticleList;
  text: ArticleText;
}

export interface ArticleList {
  items: ArticleListItem[];
  kind: 'list';
  ordered: boolean;
}

/**
 * One block of an article's body, in reading order. The page and its
 * Markdown twin both render from these, so they can't drift.
 */
export type ArticleBlock =
  | ArticleList
  | {
      /** The code as written, with its own indentation and no trailing newline. */
      code: string;
      kind: 'code';
      language: CodeLanguage;
    }
  | {
      href: string;
      kind: 'embed';
      provider: EmbedProvider;
      /** The embed's title, for its `iframe`'s accessible name. */
      title: string;
    }
  /** The article's title is the page's `h1`, so its sections start at `h2`. */
  | { kind: 'heading'; level: 2 | 3 | 4; text: string }
  /**
   * One image renders on its own, and an array renders its images together,
   * as a group.
   */
  | { image: ArticleImage | ArticleImage[]; kind: 'image' }
  | { kind: 'paragraph'; text: ArticleText }
  | {
      /**
       * Who said it. Left out for a line of the article's own, pulled out of
       * the text, which isn't a quotation (article D19).
       */
      attribution?: string;
      kind: 'quote';
      paragraphs: ArticleText[];
    }
  /** A thematic break between parts of an article. */
  | { kind: 'divider' }
  /**
   * An update's note, before the passage it's about: it shows the change
   * with this `id` (article D28).
   */
  | { changeId: string; kind: 'note' }
  | {
      caption: string;
      /**
       * What happens in it, as text. The videos are silent, so this is their
       * alternative, not captions (1.2.1, article D20).
       */
      description: string;
      kind: 'video';
      /** The still shown until it plays, at the video's own size. */
      poster: StaticImageData;
      /** A path in `public/`, since a video can't be imported. */
      src: `/articles/${ArticleSlug}/${string}.mp4`;
    }
  | {
      /** The header row's cells. */
      head: ArticleText[];
      kind: 'table';
      /** What the table holds, for its accessible name (article D5). */
      label: string;
      /** Each body row's cells, in the header's order. */
      rows: ArticleText[][];
    };

/** A page that says what changed: a link out, with its name. */
export interface ArticleSource {
  href: string;
  label: string;
}

/** One thing that changed in an update (article D26). */
export interface ArticleChange {
  /** Code that works today, when there is some. */
  code?: { code: string; language: CodeLanguage };
  /** Unique in the article, for the note that shows it. */
  id: string;
  /** What was replaced in place, when something was (article D31). */
  replaced?: { from: string; to: string };
  /** The pages that say so. Only a change Daniel made himself may have none. */
  sources: ArticleSource[];
  /** What changed, a paragraph to an entry. */
  text: ArticleText[];
  /** What changed, in a few words. */
  title: string;
}

/** A change with code that works today, which its note shows after the Callout. */
export type ArticleChangeWithCode = ArticleChange & {
  code: NonNullable<ArticleChange['code']>;
};

/** A change with no code, so its note is the Callout alone. */
export type ArticleChangeWithoutCode = Omit<ArticleChange, 'code'> & {
  code?: never;
};

/** One day's update of an article (article D26). */
export interface ArticleUpdate {
  changes: ArticleChange[];
  /** An ISO 8601 date: the day the update was published here. */
  date: string;
  /** Whether it's in the feed: a changed API or support status (article D34). */
  isSignificant: boolean;
  /** One or two sentences, for the Callout and the feed. */
  summary: string;
}

/**
 * One article: the single source for its card on Home, its row on Writing,
 * its Markdown twins and its own page.
 */
export interface ArticleContent {
  body: ArticleBlock[];
  /** An ISO 8601 date: the day it was first published. */
  date: string;
  /** The TL;DR: a few plain-text points. Left out, the page shows none (article D4). */
  keyPoints?: string[];
  /** Where it first ran. Left out for an article first published here. */
  publication?: ArticlePublication;
  /** The talk the article became, or came from. */
  relatedTalk?: TalkId;
  slug: ArticleSlug;
  /** One or two sentences, for the card, the row and the page's description. */
  summary: string;
  /** What it's about, at least one (writing D18). */
  tags: ArticleTag[];
  title: string;
  /**
   * Its whole history, newest first, one entry at most for each day. Left
   * out, the article has never been updated (article D4, D26).
   */
  updates?: ArticleUpdate[];
}

/**
 * An article with its page's `href` and its reading time, as the registry
 * gives it. Both derive from the file, so no file can disagree with them.
 */
export interface ArticleEntry extends ArticleContent {
  href: `/writing/${ArticleSlug}`;
  /** Whole minutes to read the body, rounded up: never 0. */
  readingMinutes: number;
}
