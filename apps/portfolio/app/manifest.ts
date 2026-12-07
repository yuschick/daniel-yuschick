import type { MetadataRoute } from 'next';

import { site } from '../content/site';

/**
 * The web app manifest, for Android's home screen icons (home-shell D17). The
 * 192 and 512 icons are in `public/`, exported from Figma with the rest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    description: site.description,
    display: 'browser',
    icons: [
      { sizes: '192x192', src: '/icon-192.png', type: 'image/png' },
      { sizes: '512x512', src: '/icon-512.png', type: 'image/png' },
    ],
    name: site.name,
  };
}
