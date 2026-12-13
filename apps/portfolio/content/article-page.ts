import type { ArticleEntry } from './articles';
import { CONTACT_HREF, site } from './site';
import { writing } from './writing';

/**
 * The words every article's page shares, as typed in Figma. The page and its
 * Markdown twin both read them, and each article's own copy stays in its file
 * (article D1).
 */
export const articlePage = {
  commission: {
    action: { href: CONTACT_HREF, kind: 'ask', label: writing.intro.cta.label },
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
} as const;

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
 * The article as schema.org `BlogPosting` JSON-LD (article D3). `<` is
 * escaped, so no text in it can close the `<script>` it's placed in.
 *
 * @returns The JSON text.
 */
export function articleStructuredData({
  article,
}: ArticleStructuredDataOptions): string {
  const canonicalUrl = articleCanonicalUrl({ article });

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    author: { '@type': 'Person', name: site.name, url: site.url },
    datePublished: article.date,
    description: article.summary,
    headline: article.title,
    mainEntityOfPage: canonicalUrl,
    url: articleUrl({ article }),
  }).replaceAll('<', String.raw`\u003c`);
}
