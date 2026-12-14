import {
  type MarkdownPage,
  markdownPages,
  type MarkdownPageSlug,
} from '@portfolio-markdown/pages';
import type { Metadata } from 'next';

export interface PageMetadataOptions {
  /** The page's slug in the registry, such as `about`. */
  slug: MarkdownPageSlug;
}

/**
 * Every page's head, from its one registry entry: the title and description,
 * the canonical URL and the Markdown twin (home-sections D9). A page that
 * needs something else spreads this and changes that key.
 *
 * @returns The page's metadata.
 */
export function pageMetadata({ slug }: PageMetadataOptions): Metadata {
  const { canonicalUrl, description, path, title }: MarkdownPage =
    markdownPages[slug];

  return {
    alternates: {
      canonical: canonicalUrl ?? path,
      types: { 'text/markdown': `/${slug}.md` },
    },
    description,
    title,
  };
}
