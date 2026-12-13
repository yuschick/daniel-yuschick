import { renderFeed } from '@portfolio-content/feed';

/** Rendered at build time: it changes only with the articles. */
export const dynamic = 'force-static';

/**
 * Serves `/rss.xml`, the articles' RSS feed.
 *
 * @returns The feed.
 */
export function GET(): Response {
  return new Response(renderFeed(), {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
}
