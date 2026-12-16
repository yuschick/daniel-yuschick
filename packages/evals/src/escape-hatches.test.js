import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findEscapeHatches, summarizeEscapeHatches } from './escape-hatches.js';

const find = (text) => findEscapeHatches({ file: 'a.tsx', text });

describe('findEscapeHatches', () => {
  it('reads an ESLint suppression’s rules and reason', () => {
    const [hatch] = find(
      [
        'const value = 1;',
        '// eslint-disable-next-line eqeqeq, no-console -- the loose check is deliberate (TODO: #12)',
      ].join('\n'),
    );
    assert.deepEqual(hatch, {
      file: 'a.tsx',
      line: 2,
      tool: 'eslint',
      directive: 'eslint-disable-next-line',
      rules: ['eqeqeq', 'no-console'],
      reason: 'the loose check is deliberate (TODO: #12)',
      isTracked: true,
      meetsGen01: true,
    });
  });

  it('fails GEN-01 without a rule, a reason, or a TODO or tracking issue', () => {
    const [bare, untracked, unnamed] = find(
      [
        '// eslint-disable-next-line',
        '/* eslint-disable no-console -- a logger logs */',
        '/* stylelint-disable-next-line -- why */',
      ].join('\n'),
    );
    assert.equal(bare?.meetsGen01, false);
    assert.equal(untracked?.reason, 'a logger logs');
    assert.equal(untracked?.meetsGen01, false);
    assert.deepEqual(unnamed?.rules, []);
    assert.equal(unnamed?.meetsGen01, false);
  });

  it('reads Stylelint and JSX comment suppressions', () => {
    const [css, jsx] = find(
      [
        '/* stylelint-disable-next-line selector-class-pattern -- Figma name, TODO: rename */',
        '{/* eslint-disable-next-line jsx-a11y-x/no-autofocus -- dialog opens on demand (#4) */}',
      ].join('\n'),
    );
    assert.equal(css?.tool, 'stylelint');
    assert.deepEqual(css?.rules, ['selector-class-pattern']);
    assert.equal(css?.meetsGen01, true);
    assert.equal(jsx?.reason, 'dialog opens on demand (#4)');
  });

  it('never lets @ts-ignore or @ts-nocheck meet GEN-01', () => {
    const [expected, ignored] = find(
      [
        '// @ts-expect-error -- upstream types omit inert (TODO: #402)',
        '// @ts-ignore -- quiet, TODO: #1',
      ].join('\n'),
    );
    assert.equal(expected?.tool, 'typescript');
    assert.equal(expected?.meetsGen01, true);
    assert.equal(ignored?.meetsGen01, false);
  });

  it('skips enable comments and directives outside comments', () => {
    assert.deepEqual(
      find(
        [
          '/* eslint-enable no-console */',
          "const name = 'eslint-disable';",
          '// stylelint-disabled is not a directive',
        ].join('\n'),
      ),
      [],
    );
  });
});

describe('summarizeEscapeHatches', () => {
  it('tallies by tool and by rule', () => {
    const summary = summarizeEscapeHatches(
      find(
        [
          '// eslint-disable-next-line eqeqeq -- loose (TODO: #1)',
          '// eslint-disable-next-line eqeqeq -- loose',
          '// @ts-expect-error -- mock',
        ].join('\n'),
      ),
    );
    assert.equal(summary.total, 3);
    assert.equal(summary.meetingGen01, 1);
    assert.deepEqual(summary.byTool, {
      eslint: 2,
      stylelint: 0,
      typescript: 1,
    });
    assert.deepEqual(summary.byRule, { eqeqeq: 2, '@ts-expect-error': 1 });
  });
});
