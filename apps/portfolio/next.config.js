/** @type {import('next').NextConfig} */
const nextConfig = {
  /*
   * Optimised images (home-sections D6). AVIF first, WebP for browsers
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

export default nextConfig;
