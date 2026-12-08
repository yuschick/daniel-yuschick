import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  condenseScore,
  readGateRuns,
  recordGateRun,
  scoreDirectory,
  summarizeBuild,
} from './build-evals.js';
import { project } from './project.js';

const RECORD = {
  targets: [
    {
      conformance: {
        rate: 0.5,
        passed: 1,
        applicable: 2,
        checks: [
          { id: 'GEN-02', violations: 0, rules: {} },
          { id: 'CSS-07', violations: 2, rules: { 'color-no-hex': 2 } },
        ],
      },
    },
  ],
};

const cache = mkdtempSync(join(tmpdir(), 'build-evals-'));
after(() => rmSync(cache, { recursive: true, force: true }));

describe('condenseScore', () => {
  it('keeps the rate and the failing checks', () => {
    assert.deepEqual(condenseScore(RECORD), {
      rate: 0.5,
      passed: 1,
      applicable: 2,
      failing: [{ id: 'CSS-07', violations: 2, rules: { 'color-no-hex': 2 } }],
    });
  });

  it('is null for anything that isn’t a score', () => {
    assert.equal(condenseScore({}), null);
  });
});

describe('scoreDirectory', () => {
  it('scores one folder with the profile’s command', () => {
    let ran = '';
    const score = scoreDirectory({
      directory: 'packages/react/src/components/Chip',
      run: (command) => {
        ran = command;
        return { status: 0, output: JSON.stringify(RECORD) };
      },
    });
    assert.equal(
      ran,
      `${project.commands.score} --json --path packages/react/src/components/Chip`,
    );
    assert.equal(score?.rate, 0.5);
  });

  it('never throws: a failed or garbled score is null', () => {
    assert.equal(
      scoreDirectory({
        directory: 'x',
        run: () => ({ status: 1, output: '' }),
      }),
      null,
    );
    assert.equal(
      scoreDirectory({
        directory: 'x',
        run: () => ({ status: 0, output: '{' }),
      }),
      null,
    );
  });
});

describe('the build’s record', () => {
  it('appends gate runs in order', () => {
    const first = {
      at: '1',
      passed: false,
      failedGates: ['turbo'],
      score: null,
    };
    const second = { at: '2', passed: true, failedGates: [], score: null };
    recordGateRun({ cache, gateRun: first });
    recordGateRun({ cache, gateRun: second });
    assert.deepEqual(readGateRuns(cache), [first, second]);
  });

  it('summarizes every round, with the standards each flag cites', () => {
    writeFileSync(
      join(cache, 'ledger.json'),
      JSON.stringify([
        {
          id: 'B1',
          section: 'Behavior and accessibility',
          requirement: 'Focus stays visible (A11Y-07, CSS-08).',
        },
        { id: 'A1', section: 'API', requirement: '`size`: Size' },
      ]),
    );
    writeFileSync(
      join(cache, 'rounds.json'),
      JSON.stringify({
        rounds: [
          { file: 'r3.md', verdict: 'PASS', treeHash: 'c', flagged: [] },
        ],
        invalid: ['bad.md'],
        history: [
          {
            file: 'r1.md',
            verdict: 'FAIL',
            treeHash: 'a',
            flagged: ['B1', 'A1'],
          },
          { file: 'r2.md', verdict: 'FAIL', treeHash: 'b', flagged: ['STD9'] },
        ],
        resets: 1,
      }),
    );

    const build = summarizeBuild({
      skill: 'implement',
      component: 'chip',
      cache,
    });
    assert.equal(build.gateRuns.length, 2);
    assert.deepEqual(
      build.reviewRounds.map((round) => round.verdict),
      ['FAIL', 'FAIL', 'PASS'],
    );
    assert.deepEqual(build.reviewRounds[0]?.flagged, [
      {
        id: 'B1',
        section: 'Behavior and accessibility',
        rules: ['A11Y-07', 'CSS-08'],
      },
      { id: 'A1', section: 'API', rules: [] },
    ]);
    assert.deepEqual(build.reviewRounds[1]?.flagged, [
      { id: 'STD9', section: 'unknown', rules: [] },
    ]);
    assert.equal(build.invalidReports, 1);
    assert.equal(build.resets, 1);
  });
});
