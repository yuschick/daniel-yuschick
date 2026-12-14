import { absoluteUrl } from '@portfolio-markdown/link';
import { markdownPageEntries } from '@portfolio-markdown/pages';
import type { MetadataRoute } from 'next';

/**
 * Every page whose canonical URL is on this site. An article first published
 * elsewhere names the original as canonical (article D3), so it's left out: a
 * sitemap that listed it would contradict its own page.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return markdownPageEntries
    .filter(({ canonicalUrl }) => canonicalUrl === undefined)
    .map(({ lastModified, path }) => ({
      ...(lastModified !== undefined && { lastModified }),
      url: absoluteUrl({ href: path }),
    }));
}
