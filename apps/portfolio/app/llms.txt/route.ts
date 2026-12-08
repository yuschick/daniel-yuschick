import { site } from '@portfolio-content/site';
import { heading } from '@portfolio-markdown/heading';
import { link } from '@portfolio-markdown/link';
import { list } from '@portfolio-markdown/list';
import { markdownPageEntries } from '@portfolio-markdown/pages';
import { paragraph } from '@portfolio-markdown/paragraph';

/** Rendered at build time: it changes only with the registry (home-sections D9). */
export const dynamic = 'force-static';

/**
 * Serves `/llms.txt`: the site's name, its description as a blockquote, and
 * a link to every page's Markdown twin, following the llms.txt convention.
 *
 * @returns The plain-text index.
 */
export function GET(): Response {
  const body = [
    heading({ level: 1, text: site.name }),
    `> ${paragraph({ text: site.description })}`,
    heading({ level: 2, text: 'Pages' }),
    list({
      items: markdownPageEntries.map(({ markdownPath, title }) =>
        link({ href: markdownPath, label: title }),
      ),
    }),
  ].join('\n\n');

  return new Response(`${body}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
