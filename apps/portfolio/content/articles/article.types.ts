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

/** The languages a code block can be highlighted as. */
export type CodeLanguage =
  'bash' | 'css' | 'html' | 'js' | 'json' | 'jsx' | 'ts' | 'tsx';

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
      provider: 'codepen' | 'vimeo';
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
