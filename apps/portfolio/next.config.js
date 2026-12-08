/** @type {import('next').NextConfig} */
const nextConfig = {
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
