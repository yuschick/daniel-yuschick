import { RSS_HREF, site } from '@portfolio-content/site';
import { heading } from '@portfolio-markdown/heading';
import { link } from '@portfolio-markdown/link';
import { list } from '@portfolio-markdown/list';
import {
  markdownPageEntries,
  type MarkdownPageGroup,
} from '@portfolio-markdown/pages';
import { paragraph } from '@portfolio-markdown/paragraph';

/** Rendered at build time: it changes only with the registry (home-sections D9). */
export const dynamic = 'force-static';

const GROUPS: { group: MarkdownPageGroup; title: string }[] = [
  { group: 'page', title: 'Pages' },
  { group: 'caseStudy', title: 'Case studies' },
  { group: 'article', title: 'Articles' },
];

/**
 * Serves `/llms.txt`: the site's name, its description as a blockquote, and
 * a link to every page's Markdown twin with what it's about, grouped by kind,
 * following the llms.txt convention. "Optional" is the convention's name for
 * links an agent can skip.
 *
 * @returns The plain-text index.
 */
export function GET(): Response {
  const body = [
    heading({ level: 1, text: site.name }),
    `> ${paragraph({ text: site.description })}`,
    ...GROUPS.flatMap(({ group, title }) => [
      heading({ level: 2, text: title }),
      list({
        items: markdownPageEntries
          .filter((entry) => entry.group === group)
          .map(
            ({ description, markdownPath, title: label }) =>
              `${link({ href: markdownPath, label })}: ${paragraph({ text: description })}`,
          ),
      }),
    ]),
    heading({ level: 2, text: 'Optional' }),
    list({ items: [link({ href: RSS_HREF, label: 'RSS feed' })] }),
  ].join('\n\n');

  return new Response(`${body}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
