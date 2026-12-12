import type { BrandLogo } from '@portfolio-patterns/LogoWall/LogoWall.types';
import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { type ArticleEntry, articles, type PublicationName } from './articles';
import type { BookDetailsOptions } from './books';
import { type HomeSection, sections } from './home';
import { CONTACT_HREF, type SiteLink } from './site';

/** Everything Writing's two views share, and each view's header (writing D1). */
export interface WritingContent {
  articles: HomeSection;
  books: HomeSection;
  intro: PageIntroContent & {
    /** The paragraphs under the lede. */
    body: ProseParagraph[];
    /** The call to action under the intro. */
    cta: SiteLink;
  };
  /** The sub-navigation: one link per view (D3). */
  navigation: { articles: SiteLink; books: SiteLink };
  publishedIn: { label: string; logos: BrandLogo[] };
}

/** The publications "Published in" shows, in Figma's order. */
const PUBLISHED_IN = [
  'Smashing Magazine',
  'zeroheight',
  'LogRocket',
  'CSS-Tricks',
] as const satisfies readonly PublicationName[];

const { logos: goodCompanyLogos }: { logos: BrandLogo[] } =
  sections['good-company'];

/** Writing's copy, exactly as typed in Figma, apostrophes included. */
export const writing = {
  articles: {
    description: `${String(articles.length)} articles on accessibility, CSS and design systems, newest first.`,
    id: 'articles',
    title: 'Articles',
  },
  books: {
    description:
      'Real-world tales of horror, rooted in dark tourism: real places, real lore and the nightmares buried in them.',
    id: 'horror-fiction',
    title: 'Horror fiction',
  },
  intro: {
    body: [
      [
        {
          kind: 'text',
          text: 'Most of my articles start as a problem on a real team: a release process nobody trusted, a component that tried to do too much, a theme that kept failing contrast. Writing it down is how I find out what I actually think. Every piece lives here in full, with a link to wherever it was first published.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'My fiction comes from the same place as my talks: real places, real lore and characters worth following into the dark. “The Mines” is out now, and “Digging Up The Dark” is currently in developmental edit.',
        },
      ],
    ],
    cta: { href: CONTACT_HREF, label: 'Commission an article' },
    eyebrow: 'Writing',
    lede: 'I write about accessibility, CSS and design systems, here and for publications like Smashing Magazine and zeroheight. After hours, I write my own blend of horror fiction.',
    title: 'Words of systems and fiction',
  },
  navigation: {
    articles: { href: '/writing', label: 'Articles' },
    books: { href: '/writing/books', label: 'Books' },
  },
  publishedIn: {
    label: 'Published in',
    // Good company's own logos, so one hidden there is hidden here (D15)
    logos: PUBLISHED_IN.flatMap((publication) =>
      goodCompanyLogos.filter(({ name }) => name === publication),
    ),
  },
} satisfies WritingContent;

/** The fixed texts Writing's patterns and its twins render (D1). */
export const writingLabels = {
  buyOnAmazon: 'Buy on Amazon',
  coverComingSoon: 'Cover coming soon',
  followOnGoodreads: 'Follow on Goodreads',
  goodreads: 'Goodreads',
  newer: 'Newer',
  older: 'Older',
  /** The pagination landmark's name. */
  pagination: 'Articles pages',
} satisfies Record<string, string>;

/** The articles on one page of the archive (D6). */
export const ARTICLES_PER_PAGE = 6;

/** How many pages the archive has. */
export const ARTICLES_PAGE_COUNT = Math.ceil(
  articles.length / ARTICLES_PER_PAGE,
);

export interface ArticlesPageOptions {
  /** The archive's page, from 1. */
  page: number;
}

/**
 * The articles on one page of the archive, newest first.
 *
 * @returns Up to `ARTICLES_PER_PAGE` articles.
 */
export function getArticlesPage({ page }: ArticlesPageOptions): ArticleEntry[] {
  return articles.slice(
    (page - 1) * ARTICLES_PER_PAGE,
    page * ARTICLES_PER_PAGE,
  );
}

/**
 * An archive page's link, which lands on the list rather than the intro (D7).
 * The first page is `/writing` itself, so no page has two URLs (D2).
 *
 * @returns The route, with the section's fragment.
 */
export function articlesPageHref({ page }: ArticlesPageOptions): string {
  const { href } = writing.navigation.articles;

  return `${page === 1 ? href : `${href}/page/${String(page)}`}#${writing.articles.id}`;
}

/** @returns An article's reading time, such as "8 min read". */
export function readingTime({
  readingMinutes,
}: Pick<ArticleEntry, 'readingMinutes'>): string {
  return `${String(readingMinutes)} min read`;
}

/** @returns The Goodreads link's text: a book that isn't out can only be followed. */
export function goodreadsLabel({ book }: BookDetailsOptions): string {
  return book.status === 'published'
    ? writingLabels.goodreads
    : writingLabels.followOnGoodreads;
}
