import type { MetadataRoute } from 'next';

import { site } from '../content/site';

/** Every crawler is welcome on every page, and finds them all in the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { allow: '/', userAgent: '*' },
    sitemap: new URL('/sitemap.xml', site.url).href,
  };
}
