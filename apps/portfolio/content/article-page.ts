import { getDateModified } from './articles';
import type { ArticleEntry, ArticlePublication } from './articles';
import { site } from './site';
import { PERSON_ID, serializeStructuredData } from './structured-data';
import { writing } from './writing';

/**
 * The words every article's page shares, as typed in Figma. The page and its
 * Markdown twin both read them, and each article's own copy stays in its file
 * (article D1).
 */
export const articlePage = {
  commission: {
    action: { ...writing.intro.cta, kind: 'ask' },
    description:
      'Pitch an idea. If it’s something we both care about, let’s talk it through and shape it into an article together.',
    id: 'commission',
    title: 'Got a topic in mind?',
  },
  contents: { id: 'on-this-page', title: 'On this page' },
  /** The pager landmark's name. */
  pager: 'More articles',
  talk: {
    description: 'Take these ideas further and dig into the talk.',
    id: 'watch-the-talk',
    title: 'Made it this far?',
    watch: 'Watch on YouTube',
  },
  tools: { copyLink: 'Copy link', markdown: 'View as Markdown' },
  /** An update's words: "Updated 14 Dec 2026", and its sources' label (article D27, D29). */
  update: { sources: 'Sources', updated: 'Updated' },
} as const;

export interface UpdateMissingFromOriginalOptions {
  publication: Pick<ArticlePublication, 'name'>;
}

/**
 * Says the publication's original doesn't have the update (article D27).
 *
 * @returns The sentence, such as "The original on Smashing Magazine doesn’t have this update."
 */
export function updateMissingFromOriginal({
  publication,
}: UpdateMissingFromOriginalOptions): string {
  return `The original on ${publication.name} doesn’t have this update.`;
}

export interface ArticleUrlOptions {
  article: Pick<ArticleEntry, 'href' | 'publication'>;
}

/** @returns The article's own absolute URL, on this site. */
export function articleUrl({
  article,
}: {
  article: Pick<ArticleEntry, 'href'>;
}): string {
  return new URL(article.href, site.url).href;
}

/**
 * The article's one canonical URL: the original when it first ran in a
 * publication, and this page otherwise (article D3).
 *
 * @returns An absolute URL.
 */
export function articleCanonicalUrl({ article }: ArticleUrlOptions): string {
  return article.publication?.href ?? articleUrl({ article });
}

export interface ArticleStructuredDataOptions {
  article: ArticleEntry;
}

/**
 * The article as schema.org `BlogPosting` JSON-LD (article D3). Its author is
 * the person Home and About describe (home-sections D13).
 *
 * @returns The JSON text.
 */
export function articleStructuredData({
  article,
}: ArticleStructuredDataOptions): string {
  const canonicalUrl = articleCanonicalUrl({ article });

  return serializeStructuredData({
    data: {
      '@type': 'BlogPosting',
      author: {
        '@id': PERSON_ID,
        '@type': 'Person',
        name: site.name,
        url: site.url,
      },
      dateModified: getDateModified(article),
      datePublished: article.date,
      description: article.summary,
      headline: article.title,
      mainEntityOfPage: canonicalUrl,
      url: articleUrl({ article }),
    },
  });
}
