import { defineConfig } from 'vitest/config';

import { ResultsReporter } from '@dy/test-runner/vitest-reporter';

/** A fixed intrinsic size for every image the tests import. */
const TEST_IMAGE_SIZE = { height: 100, width: 200 };

/**
 * Next turns an image import into `StaticImageData`, and Vite into a URL
 * string. This resolves image imports to the `StaticImageData` shape, so the
 * tests read `src` as production does (home-sections D9).
 *
 * @returns The Vite plugin.
 */
function staticImageData() {
  return {
    enforce: 'pre',
    name: 'portfolio-static-image-data',
    load(id) {
      if (!/\.(?:avif|jpe?g|png|svg|webp)$/.test(id)) {
        return null;
      }

      const src = `/_next/static/media/${id.split('/').at(-1)}`;

      return `export default ${JSON.stringify({ ...TEST_IMAGE_SIZE, blurDataURL: src, src })};`;
    },
  };
}

// Mirrors @dy/react's setup, so app patterns are tested the same way (FS-05)
export default defineConfig({
  // Next's tsconfig keeps JSX as is (`jsx: preserve`) for its own compiler,
  // so the tests compile it themselves, with React's automatic runtime
  plugins: [staticImageData()],
  oxc: {
    jsx: { runtime: 'automatic' },
  },
  resolve: {
    // Resolve the `@portfolio-*` aliases from tsconfig.json `paths`
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    include: ['{content,markdown,patterns,utils}/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.mjs'],
    // Writes .test-results/vitest.json for @dy/test-runner
    reporters: ['default', new ResultsReporter({ suite: 'vitest' })],
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['{content,markdown,patterns,utils}/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      reporter: ['text-summary'],
    },
  },
});
