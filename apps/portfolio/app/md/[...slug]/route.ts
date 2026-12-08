import { absoluteUrl } from '@portfolio-markdown/link';
import {
  getMarkdownPage,
  markdownPageEntries,
} from '@portfolio-markdown/pages';

/** Every twin is rendered at build time (home-sections D9). */
export const dynamic = 'force-static';

/** Any slug outside the registry is a 404. */
export const dynamicParams = false;

interface MarkdownRouteContext {
  params: Promise<{ slug: string[] }>;
}

/**
 * Lists every registered twin, so each is prerendered.
 *
 * @returns One `slug` per registry entry, split into its segments.
 */
export function generateStaticParams(): { slug: string[] }[] {
  return markdownPageEntries.map(({ segments }) => ({ slug: segments }));
}

/**
 * Serves a page's Markdown twin, reached from `/{slug}.md` through the
 * rewrite in `next.config.js`, with a canonical link to the HTML page.
 *
 * @returns The Markdown, or a 404 for a slug outside the registry.
 */
export async function GET(
  _request: Request,
  { params }: MarkdownRouteContext,
): Promise<Response> {
  const { slug } = await params;
  const page = getMarkdownPage({ segments: slug });

  if (!page) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(page.render(), {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      link: `<${absoluteUrl({ href: page.path })}>; rel="canonical"`,
    },
  });
}
