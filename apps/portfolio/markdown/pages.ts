import { about } from '@portfolio-content/about';
import { accessibility } from '@portfolio-content/accessibility';
import {
  articles,
  type ArticleSlug,
  getDateModified,
} from '@portfolio-content/articles';
import { books } from '@portfolio-content/books';
import {
  caseStudies,
  type CaseStudySlug,
  caseStudyTitle,
} from '@portfolio-content/case-studies';
import { contact } from '@portfolio-content/contact';
import { mediaKit } from '@portfolio-content/media-kit';
import { site } from '@portfolio-content/site';
import { speaking } from '@portfolio-content/speaking';
import { work } from '@portfolio-content/work';
import { writing } from '@portfolio-content/writing';

import { renderAbout } from './about';
import { renderAccessibility } from './accessibility';
import { renderArticle } from './article';
import { renderCaseStudy } from './case-study';
import { renderContact } from './contact';
import { renderHome } from './home';
import { renderMediaKit } from './media-kit';
import { renderSpeaking } from './speaking';
import { renderWork } from './work';
import { renderWriting, renderWritingBooks } from './writing';

/** A case study's registry slug: its path without the leading slash. */
type CaseStudyPageSlug = `work/case-studies/${CaseStudySlug}`;

/** An article's registry slug: its path without the leading slash. */
type ArticlePageSlug = `writing/${ArticleSlug}`;

/** The group a page belongs to in `/llms.txt`. */
export type MarkdownPageGroup = 'article' | 'caseStudy' | 'page';

export interface MarkdownPage {
  /** The original's URL, when the page first ran on another site (article D3). */
  canonicalUrl?: string;
  /** One or two sentences for search results, link previews and `/llms.txt`. */
  description: string;
  group: MarkdownPageGroup;
  /** The ISO date the page last changed, when its content records one. */
  lastModified?: string;
  /** The HTML page's path, which the twin's canonical link points to. */
  path: string;
  /** Renders the twin from the page's content (home-sections D1). */
  render: () => string;
  /** The page's title, for its `<title>` and `/llms.txt`. */
  title: string;
}

/**
 * One entry per case study, from its own file, so a new case study's twin
 * can't be forgotten (case-study D10).
 */
const caseStudyPages = Object.fromEntries(
  caseStudies.map((caseStudy) => [
    caseStudy.href.slice(1),
    {
      description: caseStudy.summary,
      group: 'caseStudy',
      path: caseStudy.href,
      render: () => renderCaseStudy({ caseStudy }),
      title: caseStudyTitle(caseStudy),
    },
  ]),
  // `Object.fromEntries` widens its keys to `string`; every slug is in `caseStudies`
) as Record<CaseStudyPageSlug, MarkdownPage>;

/** One entry per article, from its own file, as the case studies' (article D25). */
const articlePages = Object.fromEntries(
  articles.map((article) => [
    article.href.slice(1),
    {
      ...(article.publication && { canonicalUrl: article.publication.href }),
      description: article.summary,
      group: 'article',
      lastModified: getDateModified(article) ?? article.date,
      path: article.href,
      render: () => renderArticle({ article }),
      title: article.title,
    },
  ]),
  // `Object.fromEntries` widens its keys to `string`; every slug is in `articles`
) as Record<ArticlePageSlug, MarkdownPage>;

/**
 * Every page's Markdown twin, keyed by slug: the HTML path without its
 * leading slash, `index` for `/` (home-sections D9). Adding a page adds one
 * entry here.
 */
export const markdownPages = {
  index: {
    description: site.description,
    group: 'page',
    path: '/',
    render: renderHome,
    title: 'Home',
  },
  about: {
    description: about.lede,
    group: 'page',
    path: '/about',
    render: renderAbout,
    title: 'About',
  },
  speaking: {
    description: speaking.intro.lede,
    group: 'page',
    path: '/speaking',
    render: renderSpeaking,
    title: 'Speaking',
  },
  accessibility: {
    description: accessibility.lede,
    group: 'page',
    path: '/accessibility',
    render: renderAccessibility,
    title: 'Accessibility',
  },
  'media-kit': {
    description: mediaKit.lede,
    group: 'page',
    path: '/media-kit',
    render: renderMediaKit,
    title: 'Media kit',
  },
  work: {
    description: work.intro.lede,
    group: 'page',
    path: '/work',
    render: renderWork,
    title: 'Work',
  },
  ...caseStudyPages,
  writing: {
    description: writing.intro.lede,
    group: 'page',
    path: '/writing',
    render: renderWriting,
    title: 'Writing',
  },
  'writing/books': {
    description: `Horror fiction by ${site.name}: ${new Intl.ListFormat('en').format(books.map(({ title }) => title))}.`,
    group: 'page',
    path: '/writing/books',
    render: renderWritingBooks,
    title: 'Books',
  },
  ...articlePages,
  contact: {
    description: contact.intro.lede,
    group: 'page',
    path: '/contact',
    render: renderContact,
    title: 'Contact',
  },
} satisfies Record<string, MarkdownPage>;

/** Every page's slug. */
export type MarkdownPageSlug = keyof typeof markdownPages;

export interface MarkdownPageEntry extends MarkdownPage {
  /** The twin's path: `/{slug}.md`. */
  markdownPath: string;
  /** The route's catch-all segments: the slug split on `/`. */
  segments: string[];
  slug: string;
}

/** The registry as a list, in its order. */
export const markdownPageEntries: MarkdownPageEntry[] = Object.entries(
  markdownPages,
).map(([slug, page]) => ({
  ...page,
  markdownPath: `/${slug}.md`,
  segments: slug.split('/'),
  slug,
}));

export interface GetMarkdownPageOptions {
  /** The route's catch-all segments, such as `['work', 'case-studies', 'posti']`. */
  segments: string[];
}

/**
 * Finds the page whose slug is the segments joined by `/`.
 *
 * @returns The page, or `undefined` when there's none.
 */
export function getMarkdownPage({
  segments,
}: GetMarkdownPageOptions): MarkdownPageEntry | undefined {
  const slug = segments.join('/');

  return markdownPageEntries.find((entry) => entry.slug === slug);
}
