import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/*
 * What a page may load (home-shell D21). Every page is prerendered, so there's
 * no request to make a nonce for, and Next's own inline scripts need
 * 'unsafe-inline'. What's left still stops another site's scripts, frames and
 * form targets, and stops any site from framing this one. The two frames are
 * the articles' demos (article D21).
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "connect-src 'self'",
  "font-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'frame-src https://codepen.io https://player.vimeo.com',
  "img-src 'self' blob: data:",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  {
    key: 'Permissions-Policy',
    value: 'browsing-topics=(), camera=(), geolocation=(), microphone=()',
  },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  /*
   * Optimized images (home-sections D6). AVIF first, WebP for browsers
   * without it, the source format last. Most frames are at most about
   * 750px, so 1920 covers them at 2x. 2560 and 3840 are for the 404's
   * full-width painting (not-found D3); 2048 would only add transformations.
   * 1280 serves a 610px cover at 2x, which 1200 just misses.
   * Static imports are content-hashed and immutable, so the default cache
   * TTL needs no change.
   */
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1920, 2560, 3840],
    formats: ['image/avif', 'image/webp'],
  },
  poweredByHeader: false,
  /**
   * Every page's Markdown twin is its path plus `.md`, served by one Route
   * Handler: `/index.md` reaches `/md/index` (home-sections D9).
   *
   * @returns The rewrites.
   */
  async rewrites() {
    return [{ source: '/:path(.+)\\.md', destination: '/md/:path' }];
  },
};

/**
 * Every response gets the security headers (home-shell D21), except in
 * development, where React needs `eval` and Next a socket. Vercel sends
 * `Strict-Transport-Security` itself.
 *
 * @param {string} phase - What Next loads the config for.
 * @returns {import('next').NextConfig} The config.
 */
export default function createNextConfig(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return nextConfig;
  }

  return {
    ...nextConfig,
    async headers() {
      return [{ source: '/:path*', headers: securityHeaders }];
    },
  };
}
