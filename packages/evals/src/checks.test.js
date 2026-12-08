import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CHECKS, checkFor, fileKinds, RULE_MAP } from './checks.js';

describe('checkFor', () => {
  it('maps a tool rule to the standard it enforces', () => {
    assert.equal(
      checkFor({ tool: 'eslint', rule: 'id-length', message: '' }),
      'GEN-02',
    );
    assert.equal(
      checkFor({ tool: 'stylelint', rule: 'color-no-hex', message: '' }),
      'CSS-07',
    );
    assert.equal(
      checkFor({
        tool: 'stylelint',
        rule: 'logical-css/require-logical-properties',
        message: '',
      }),
      'CSS-10',
    );
    assert.equal(
      checkFor({ tool: 'eslint', rule: 'jsx-a11y-x/alt-text', message: '' }),
      'A11Y',
    );
  });

  it('reads the standard a shared rule cites in its message', () => {
    assert.equal(
      checkFor({
        tool: 'eslint',
        rule: 'no-restricted-syntax',
        message: 'Use a string-literal union instead of an enum (TS-07).',
      }),
      'TS-07',
    );
    assert.equal(
      checkFor({
        tool: 'eslint',
        rule: 'no-restricted-imports',
        message: 'Use a path alias instead of a deep relative import (FS-06).',
      }),
      'FS-06',
    );
  });

  it('ignores a cited ID that isn’t a check', () => {
    assert.equal(
      checkFor({
        tool: 'eslint',
        rule: 'no-restricted-syntax',
        message: 'Something advisory (PROP-03).',
      }),
      'baseline:eslint',
    );
  });

  it('counts unused and undescribed suppressions against GEN-01', () => {
    assert.equal(
      checkFor({
        tool: 'eslint',
        rule: null,
        message:
          "Unused eslint-disable directive (no problems were reported from 'no-console').",
      }),
      'GEN-01',
    );
    assert.equal(
      checkFor({
        tool: 'stylelint',
        rule: '--report-descriptionless-disables',
        message: 'Disable for "color-no-hex" is missing a description',
      }),
      'GEN-01',
    );
  });

  it('puts everything else in its tool’s baseline', () => {
    assert.equal(
      checkFor({ tool: 'eslint', rule: 'eqeqeq', message: '' }),
      'baseline:eslint',
    );
    assert.equal(
      checkFor({ tool: 'eslint', rule: null, message: 'Parsing error' }),
      'baseline:eslint',
    );
    assert.equal(
      checkFor({ tool: 'stylelint', rule: 'max-nesting-depth', message: '' }),
      'baseline:stylelint',
    );
  });

  it('maps only to checks that exist', () => {
    const ids = new Set(CHECKS.map((check) => check.id));
    for (const entry of RULE_MAP) {
      assert.ok(ids.has(entry.check), `${entry.check} is a check`);
    }
  });
});

describe('fileKinds', () => {
  it('tells scripts, TypeScript, JSX and CSS apart', () => {
    assert.deepEqual(fileKinds('a/Button.tsx'), [
      'script',
      'typescript',
      'jsx',
    ]);
    assert.deepEqual(fileKinds('a/useThing.ts'), ['script', 'typescript']);
    assert.deepEqual(fileKinds('next.config.js'), ['script']);
    assert.deepEqual(fileKinds('a/Button.module.css'), ['css']);
  });
});
