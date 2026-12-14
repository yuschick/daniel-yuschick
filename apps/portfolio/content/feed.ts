import { articleUrl } from './article-page';
import { articles, describeArticles, tagLabels } from './articles';
import type { ArticleEntry, ArticleUpdate } from './articles';
import { RSS_HREF, site } from './site';
import { writing } from './writing';

/** The feed's name, in feed readers and in the link that lets them find it. */
export const FEED_TITLE = `${writing.intro.eyebrow} · ${site.name}`;

interface XmlElementOptions {
  /** An attribute's literal text, such as `isPermaLink="false"`. */
  attribute?: string;
  name: string;
  /** Plain text, escaped here. */
  text: string;
}

/** One element holding text, with the characters XML reserves escaped. */
function xmlElement({ attribute, name, text }: XmlElementOptions): string {
  const escaped = text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  const start = attribute === undefined ? name : `${name} ${attribute}`;

  return `<${start}>${escaped}</${name}>`;
}

/** An ISO date reads as midnight UTC, which is the date format RSS asks for. */
function pubDate({ date }: { date: string }): string {
  return xmlElement({ name: 'pubDate', text: new Date(date).toUTCString() });
}

/** One item, and the date it sorts by. */
interface DatedItem {
  date: string;
  xml: string;
}

interface FeedItemOptions {
  article: ArticleEntry;
}

/**
 * One article's item. Its `guid` is the page's URL, so a reader keeps its
 * place however the rest of the item changes.
 */
function feedItem({ article }: FeedItemOptions): DatedItem {
  const url = articleUrl({ article });

  return {
    date: article.date,
    xml: [
      '<item>',
      xmlElement({ name: 'title', text: article.title }),
      xmlElement({ name: 'link', text: url }),
      xmlElement({ name: 'guid', text: url }),
      pubDate(article),
      xmlElement({ name: 'description', text: article.summary }),
      ...tagLabels({ tags: article.tags }).map((label) =>
        xmlElement({ name: 'category', text: label }),
      ),
      '</item>',
    ].join('\n'),
  };
}

interface UpdateItemOptions {
  article: ArticleEntry;
  update: ArticleUpdate;
}

/**
 * A significant update's own item, because readers don't show an item again
 * when only its content changes (article D34). Its `guid` is the page's URL
 * and the update's date, which isn't an address of its own.
 */
function updateItem({ article, update }: UpdateItemOptions): DatedItem {
  const url = articleUrl({ article });

  return {
    date: update.date,
    xml: [
      '<item>',
      xmlElement({ name: 'title', text: `Updated: ${article.title}` }),
      xmlElement({ name: 'link', text: url }),
      xmlElement({
        attribute: 'isPermaLink="false"',
        name: 'guid',
        text: `${url}#updated-${update.date}`,
      }),
      pubDate(update),
      xmlElement({ name: 'description', text: update.summary }),
      '</item>',
    ].join('\n'),
  };
}

/**
 * Each article's item, and an item for each of its significant updates.
 *
 * @returns The items, newest first. A stable sort keeps the entries' order
 *   for a shared date.
 */
function feedItems({ entries }: Required<RenderFeedOptions>): string[] {
  return entries
    .flatMap((article) => [
      feedItem({ article }),
      ...(article.updates ?? [])
        .filter(({ isSignificant }) => isSignificant)
        .map((update) => updateItem({ article, update })),
    ])
    .sort((first, second) => second.date.localeCompare(first.date))
    .map(({ xml }) => xml);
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
    ...feedItems({ entries }),
    '</channel>',
    '</rss>',
  ].join('\n')}\n`;
}
