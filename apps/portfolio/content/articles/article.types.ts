import type { ProseSegment } from '@portfolio-patterns/Prose/Prose.types';
import type { StaticImageData } from 'next/image';

import type { TalkId } from '../events';

/** Each article's slug: its file's name, and its page's last URL segment. */
export type ArticleSlug =
  | '5-accessibility-quick-wins-you-can-implement-today'
  | 'a-deep-dive-into-css-individual-transform-properties'
  | 'accessible-web-apps-with-react-typescript-and-allyjs'
  | 'art-direction-with-gatsby-image-and-the-aspect-ratio-bug'
  | 'avoiding-common-theming-pitfalls-with-react-and-styled-components'
  | 'building-custom-and-localized-error-messages-with-joi'
  | 'css-logical-properties-are-the-future-of-the-web-and-i18n'
  | 'deep-dive-into-my-new-website'
  | 'easy-peasy-stores-with-public-and-private-actions'
  | 'fluid-typography-with-css-clamp-is-my-new-favorite-thing'
  | 'getting-dynamic-with-css-variables-and-media-queries'
  | 'improve-web-app-accessibility-with-react-focus-on'
  | 'keys-to-an-accessibility-mindset'
  | 'linting-defensive-and-logical-css-with-stylelint-plugins'
  | 'logical-css-with-styled-components-mixins'
  | 'manage-accessible-design-system-themes-with-css-color-contrast'
  | 'netlify-deploy-treating-warnings-as-errors'
  | 'organicss-mixins-for-writing-logical-css'
  | 'refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles'
  | 'rhubarb-css-mixins-for-writing-logical-css'
  | 'simplify-your-color-palette-with-css-color-mix'
  | 'switching-it-up-with-htmls-latest-control'
  | 'the-key-to-good-component-design-is-selfishness'
  | 'translating-placeholder-alt-and-title-text-with-react-intl'
  | 'what-ive-learned-validating-with-joi';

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
  | 'bash'
  | 'css'
  | 'html'
  | 'js'
  | 'json'
  | 'jsx'
  | 'scss'
  | 'text'
  | 'ts'
  | 'tsx'
  | 'yaml';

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
  | { kind: 'quote'; paragraphs: ArticleText[] }
  /** A thematic break between parts of an article. */
  | { kind: 'divider' }
  | {
      /** What the video shows: it has no sound, so no captions track. */
      caption: string;
      kind: 'video';
      /** A path in `public/`, since a video can't be imported. */
      src: `/articles/${ArticleSlug}/${string}.mp4`;
    }
  | {
      /** The header row's cells. */
      head: ArticleText[];
      kind: 'table';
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
  /** Where it first ran. Left out for an article first published here. */
  publication?: ArticlePublication;
  /** The talk the article became, or came from. */
  relatedTalk?: TalkId;
  slug: ArticleSlug;
  /** One or two sentences, for the card, the row and the page's description. */
  summary: string;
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
