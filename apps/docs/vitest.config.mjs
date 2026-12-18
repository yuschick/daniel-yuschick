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
import {
  hasScreenshotReference,
  screenshotOptions,
} from './.storybook/screenshots.mjs';

const configDir = path.join(import.meta.dirname, '.storybook');

// @dy/storybook-config's COLOR_SCHEMES and COLOR_SCHEME_GLOBAL, written out:
// its theme module reads the built token manifest, and Node loads this config
// before anything is built.
const COLOR_SCHEMES = ['dark', 'light'];
const COLOR_SCHEME_GLOBAL = 'colorScheme';

// A fresh object for each project, because Vitest names the instances in place.
const defineBrowser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  commands: {
    clickElement,
    emulateMedia,
    forcePseudoState,
    hasScreenshotReference,
    pressKey,
    resetPointer,
  },
  // Where reference screenshots live; see .storybook/screenshots.mjs.
  expect: { toMatchScreenshot: screenshotOptions },
  instances: [{ browser: 'chromium' }],
});

/**
 * One project per color scheme, named for it in the test output. The theme
 * toggle's global picks the scheme, and the shared preview applies it to the
 * root before each story, so axe and every play function run in both.
 */
function defineSchemeProject(colorScheme) {
  return {
    plugins: [
      storybookTest({
        configDir,
        initialGlobals: { [COLOR_SCHEME_GLOBAL]: colorScheme },
      }),
    ],
    test: {
      name: `storybook (${colorScheme})`,
      setupFiles: ['./.storybook/vitest.setup.ts'],
      browser: defineBrowser(),
      // Storybook locks file writes through the Vitest API. CI unlocks them on
      // its throwaway runner, so a screenshot run can write its references and
      // diffs; a local run stays locked, and never compares a screenshot anyway.
      // Per project: the Storybook plugin reads it from the project it's in.
      api: { allowWrite: Boolean(process.env.CI) },
    },
  };
}

// Every story is a test: it renders in a real browser, runs its play
// function and is checked by axe, in light and dark (FS-05, A11Y-14).
export default defineConfig({
  test: {
    projects: COLOR_SCHEMES.map(defineSchemeProject),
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
