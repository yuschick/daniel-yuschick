import { describe, expect, it } from 'vitest';

import { ARTICLE_SLUGS, articles, getArticle } from './articles';
import { updatedArticle } from './articles/updates.mock';
import { renderFeed } from './feed';

interface ParseFeedOptions {
  xml: string;
}

/** Parses as XML, which fails on anything that isn't well formed. */
function parseFeed({ xml }: ParseFeedOptions): Document {
  const feed = new DOMParser().parseFromString(xml, 'application/xml');

  expect(feed.querySelector('parsererror')).toBeNull();

  return feed;
}

/** The articles' own items, without their updates' (article D34). */
function getArticleItems({ xml }: ParseFeedOptions): Element[] {
  return [...parseFeed({ xml }).querySelectorAll('item')].filter(
    (item) =>
      item.querySelector('guid')?.getAttribute('isPermaLink') !== 'false',
  );
}

describe('renderFeed', () => {
  it('lists every article, newest first, by its page on this site', () => {
    const links = getArticleItems({ xml: renderFeed() }).map(
      (item) => item.querySelector('link')?.textContent,
    );

    expect(links).toEqual(
      ARTICLE_SLUGS.map((slug) => `https://danielyuschick.com/writing/${slug}`),
    );
  });

  it("carries each article's title, summary and date", () => {
    const items = getArticleItems({ xml: renderFeed() }).map((item) => ({
      date: new Date(item.querySelector('pubDate')?.textContent ?? '')
        .toISOString()
        .slice(0, 10),
      summary: item.querySelector('description')?.textContent,
      title: item.querySelector('title')?.textContent,
    }));

    expect(items).toEqual(
      articles.map(({ date, summary, title }) => ({ date, summary, title })),
    );
  });

  it('keeps reserved characters as text', () => {
    const article = {
      ...getArticle({ slug: 'keys-to-an-accessibility-mindset' }),
      summary: 'Use <button> & not ]]> or &amp;',
    };
    const feed = parseFeed({ xml: renderFeed({ entries: [article] }) });

    expect(feed.querySelector('item > description')?.textContent).toBe(
      article.summary,
    );
  });

  it('keeps one item an article until an update is significant (article D34)', () => {
    const quiet = {
      ...updatedArticle,
      updates: updatedArticle.updates?.map((update) => ({
        ...update,
        isSignificant: false,
      })),
    };
    const feed = parseFeed({ xml: renderFeed({ entries: [quiet] }) });

    expect(feed.querySelectorAll('item')).toHaveLength(1);
    expect(feed.querySelector('item > title')?.textContent).toBe(quiet.title);
  });

  it('gives a significant update its own item, newest first (article D34)', () => {
    const older = getArticle({ slug: 'keys-to-an-accessibility-mindset' });
    const newer = getArticle({
      slug: 'refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles',
    });
    const feed = parseFeed({
      xml: renderFeed({ entries: [newer, updatedArticle] }),
    });
    const items = [...feed.querySelectorAll('item')].map((item) => ({
      date: new Date(item.querySelector('pubDate')?.textContent ?? '')
        .toISOString()
        .slice(0, 10),
      guid: item.querySelector('guid')?.textContent,
      isPermaLink: item.querySelector('guid')?.getAttribute('isPermaLink'),
      link: item.querySelector('link')?.textContent,
      summary: item.querySelector('description')?.textContent,
      title: item.querySelector('title')?.textContent,
    }));
    const url = `https://danielyuschick.com${updatedArticle.href}`;

    expect(items[0]).toEqual({
      date: '2026-12-14',
      guid: `${url}#updated-2026-12-14`,
      isPermaLink: 'false',
      link: url,
      summary: updatedArticle.updates?.[0]?.summary,
      title: `Updated: ${updatedArticle.title}`,
    });
    expect(items.slice(1).map(({ title }) => title)).toEqual([
      newer.title,
      older.title,
    ]);
    expect(items.slice(1).map(({ isPermaLink }) => isPermaLink)).toEqual([
      null,
      null,
    ]);
  });
});
