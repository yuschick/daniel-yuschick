import { articleUrl } from './article-page';
import { articles, describeArticles, tagLabels } from './articles';
import type { ArticleEntry } from './articles';
import { RSS_HREF, site } from './site';
import { writing } from './writing';

/** The feed's name, in feed readers and in the link that lets them find it. */
export const FEED_TITLE = `${writing.intro.eyebrow} · ${site.name}`;

interface XmlElementOptions {
  name: string;
  /** Plain text, escaped here. */
  text: string;
}

/** One element holding text, with the characters XML reserves escaped. */
function xmlElement({ name, text }: XmlElementOptions): string {
  const escaped = text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

  return `<${name}>${escaped}</${name}>`;
}

interface FeedItemOptions {
  article: ArticleEntry;
}

/**
 * One article's item. Its `guid` is the page's URL, so a reader keeps its
 * place however the rest of the item changes.
 */
function feedItem({ article }: FeedItemOptions): string {
  const url = articleUrl({ article });

  return [
    '<item>',
    xmlElement({ name: 'title', text: article.title }),
    xmlElement({ name: 'link', text: url }),
    xmlElement({ name: 'guid', text: url }),
    // An ISO date reads as midnight UTC, which is the date format RSS asks for
    xmlElement({
      name: 'pubDate',
      text: new Date(article.date).toUTCString(),
    }),
    xmlElement({ name: 'description', text: article.summary }),
    ...tagLabels({ tags: article.tags }).map((label) =>
      xmlElement({ name: 'category', text: label }),
    ),
    '</item>',
  ].join('\n');
}

export interface RenderFeedOptions {
  /** The articles to list, newest first. Every article by default. */
  entries?: readonly ArticleEntry[];
}

/**
 * Renders the RSS 2.0 feed: each article's summary and a link to its page on
 * this site, wherever it first ran.
 *
 * @returns The XML document.
 */
export function renderFeed({
  entries = articles,
}: RenderFeedOptions = {}): string {
  const feedUrl = new URL(RSS_HREF, site.url).href;
  const writingUrl = new URL(writing.navigation.articles.href, site.url).href;

  return `${[
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    xmlElement({ name: 'title', text: FEED_TITLE }),
    xmlElement({ name: 'link', text: writingUrl }),
    xmlElement({
      name: 'description',
      text: describeArticles({ articles: entries }),
    }),
    xmlElement({ name: 'language', text: 'en' }),
    `<atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>`,
    ...entries.map((article) => feedItem({ article })),
    '</channel>',
    '</rss>',
  ].join('\n')}\n`;
}
