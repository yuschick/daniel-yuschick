import path from 'node:path';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

import { ResultsReporter } from '@dy/test-runner/vitest-reporter';

import {
  clickElement,
  emulateMedia,
  forcePseudoState,
  pressKey,
  resetPointer,
} from './.storybook/browserCommands.mjs';

// Every story is a test: it renders in a real browser, runs its play
// function and is checked by axe (FS-05, A11Y-14).
export default defineConfig({
  plugins: [
    storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') }),
  ],
  test: {
    name: 'storybook',
    setupFiles: ['./.storybook/vitest.setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      commands: {
        clickElement,
        emulateMedia,
        forcePseudoState,
        pressKey,
        resetPointer,
      },
      instances: [{ browser: 'chromium' }],
    },
    // Writes .test-results/storybook.json for @dy/test-runner
    reporters: ['default', new ResultsReporter({ suite: 'storybook' })],
    coverage: {
      enabled: true,
      provider: 'v8',
      // The stories render @dy/react's source, so that's what they cover
      allowExternal: true,
      include: ['../../packages/react/src/**/*.{ts,tsx}'],
      exclude: [
        '../../packages/react/src/**/*.test.{ts,tsx}',
        '../../packages/react/src/**/*.stories.tsx',
      ],
      reporter: ['text-summary'],
    },
  },
});
