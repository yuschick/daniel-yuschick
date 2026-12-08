/** @type {import('next').NextConfig} */
const nextConfig = {
  /*
   * Optimised images (home-sections D6). AVIF first, WebP for browsers
   * without it, the source format last. Widths stop at 1920: the largest
   * frame is about 750px, so 2048 and 3840 would only add transformations.
   * 1280 serves a 610px cover at 2x, which 1200 just misses.
   * Static imports are content-hashed and immutable, so the default cache
   * TTL needs no change.
   */
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1920],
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
