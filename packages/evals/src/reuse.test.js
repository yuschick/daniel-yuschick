import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findReusable } from './reuse.js';

const RULESET = { hash: 'abc', tools: { eslint: '10.12.0' } };
const PREVIOUS = {
  source: { commit: 'c0ffee' },
  ruleset: RULESET,
  targets: [
    { name: 'portfolio', medium: 'code', workspace: 'apps/portfolio' },
    { name: 'react', medium: 'code', workspace: 'packages/react' },
    { name: 'Home', medium: 'design' },
  ],
};

describe('findReusable', () => {
  it('reuses the code scores of workspaces unchanged since their commit', () => {
    const reused = findReusable({
      previous: PREVIOUS,
      ruleset: RULESET,
      isUnchanged: (commit, workspace) =>
        commit === 'c0ffee' && workspace === 'apps/portfolio',
    });
    assert.deepEqual(
      reused.map((target) => target.name),
      ['portfolio'],
    );
  });

  it('reuses nothing once the rules or the tools change', () => {
    for (const ruleset of [
      { ...RULESET, hash: 'def' },
      { ...RULESET, tools: { eslint: '10.13.0' } },
    ]) {
      assert.deepEqual(
        findReusable({ previous: PREVIOUS, ruleset, isUnchanged: () => true }),
        [],
      );
    }
  });

  it('reuses nothing without an earlier record or its commit', () => {
    for (const previous of [null, { ...PREVIOUS, source: {} }]) {
      assert.deepEqual(
        findReusable({ previous, ruleset: RULESET, isUnchanged: () => true }),
        [],
      );
    }
  });
});
