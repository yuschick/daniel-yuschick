import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { summarizeConformance } from './conformance.js';

const byId = (summary, id) => summary.checks.find((check) => check.id === id);

describe('summarizeConformance', () => {
  it('applies only the checks the scored files can fail', () => {
    const summary = summarizeConformance({
      files: ['a/Button.module.css'],
      violations: [],
    });
    assert.equal(byId(summary, 'CSS-07')?.applies, true);
    assert.equal(byId(summary, 'GEN-02')?.applies, false);
    assert.equal(summary.rate, 1);
    assert.equal(summary.applicable, 8);
  });

  it('rates rules met over rules applicable, however many violations', () => {
    const summary = summarizeConformance({
      files: ['a/Button.tsx', 'a/Button.module.css'],
      violations: [
        {
          tool: 'stylelint',
          rule: 'color-no-hex',
          message: 'x',
          file: 'a/Button.module.css',
          line: 3,
        },
        {
          tool: 'stylelint',
          rule: 'color-named',
          message: 'x',
          file: 'a/Button.module.css',
          line: 4,
        },
        {
          tool: 'eslint',
          rule: 'id-length',
          message: 'x',
          file: 'a/Button.tsx',
          line: 1,
        },
      ],
    });
    assert.equal(summary.applicable, 22);
    assert.equal(summary.passed, 20);
    assert.equal(summary.rate, 20 / 22);
    assert.equal(summary.violations, 3);
    assert.deepEqual(byId(summary, 'CSS-07')?.rules, {
      'color-no-hex': 1,
      'color-named': 1,
    });
    assert.deepEqual(byId(summary, 'CSS-07')?.files, {
      'a/Button.module.css': 2,
    });
  });

  it('has no rate when nothing was scored', () => {
    assert.equal(
      summarizeConformance({ files: [], violations: [] }).rate,
      null,
    );
  });
});
