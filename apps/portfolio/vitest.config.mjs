import { defineConfig } from 'vitest/config';

import { ResultsReporter } from '@dy/test-runner/vitest-reporter';

// Mirrors @dy/react's setup, so app patterns are tested the same way (FS-05)
export default defineConfig({
  // Next's tsconfig keeps JSX as is (`jsx: preserve`) for its own compiler,
  // so the tests compile it themselves, with React's automatic runtime
  oxc: {
    jsx: { runtime: 'automatic' },
  },
  resolve: {
    // Resolve the `@portfolio-*` aliases from tsconfig.json `paths`
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    include: ['{content,patterns,utils}/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.mjs'],
    // Writes .test-results/vitest.json for @dy/test-runner
    reporters: ['default', new ResultsReporter({ suite: 'vitest' })],
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['{content,patterns,utils}/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      reporter: ['text-summary'],
    },
  },
});
