import { describe, expect, it } from 'vitest';

import { ARTICLE_SLUGS, articles, getArticle } from './articles';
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

describe('renderFeed', () => {
  it('lists every article, newest first, by its page on this site', () => {
    const feed = parseFeed({ xml: renderFeed() });
    const links = [...feed.querySelectorAll('item > link')].map(
      ({ textContent }) => textContent,
    );

    expect(links).toEqual(
      ARTICLE_SLUGS.map((slug) => `https://danielyuschick.com/writing/${slug}`),
    );
  });

  it("carries each article's title, summary and date", () => {
    const feed = parseFeed({ xml: renderFeed() });
    const items = [...feed.querySelectorAll('item')].map((item) => ({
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
});
