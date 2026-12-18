import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';

// Run RuleTester cases through Node's built-in test runner
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

export const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const typedFixtureDir = join(
  dirname(fileURLToPath(import.meta.url)),
  'rules/fixtures/typed',
);

/** A file in the typed fixture project, for cases whose rule reads types. */
export const typedFilename = join(typedFixtureDir, 'component.tsx');

export const typedRuleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      ecmaFeatures: { jsx: true },
      project: './tsconfig.json',
      tsconfigRootDir: typedFixtureDir,
    },
  },
});
