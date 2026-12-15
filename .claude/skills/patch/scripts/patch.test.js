import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  compareVersions,
  diffLockfiles,
  groupAlerts,
  inRange,
  isFixFile,
  isRecordFile,
  planVersions,
  readLockfile,
  readVerdict,
  slugFor,
  stillVulnerable,
  worstSeverity,
} from './patch.js';
import { addRun, summarizeRun } from './record-session.js';

const LOCKFILE = `lockfileVersion: '9.0'

importers:

  .:
    devDependencies:
      ws:
        specifier: ^8.0.0
        version: 8.22.1

packages:

  '@humanfs/node@0.16.7':
    resolution: {integrity: sha512-x}

  picomatch@2.3.1:
    resolution: {integrity: sha512-y}

  picomatch@4.0.7:
    resolution: {integrity: sha512-z}

  ws@8.22.1:
    resolution: {integrity: sha512-w}

snapshots:

  '@vitest/browser@5.0.5(vitest@5.0.5)':
    dependencies:
      ws: 8.22.1

  ws@8.22.1: {}
`;

const rawAlert = (overrides) => ({
  number: 1,
  state: 'open',
  html_url: 'https://github.com/example/repo/security/dependabot/1',
  dependency: {
    package: { name: 'picomatch', ecosystem: 'npm' },
    manifest_path: 'pnpm-lock.yaml',
  },
  security_advisory: {
    severity: 'medium',
    summary: 'A problem',
    ghsa_id: 'GHSA-1',
  },
  security_vulnerability: {
    vulnerable_version_range: '< 2.3.2',
    first_patched_version: { identifier: '2.3.2' },
  },
  ...overrides,
});

describe('versions', () => {
  test('compare by number, not as text', () => {
    assert.ok(compareVersions('2.10.0', '2.9.0') > 0);
    assert.ok(compareVersions('8.22.1', '8.23.0') < 0);
    assert.equal(compareVersions('1.0.0', '1.0'), 0);
  });

  test('a prerelease comes before its release', () => {
    assert.ok(compareVersions('3.0.0-beta.1', '3.0.0') < 0);
  });

  test('read GitHub advisory ranges', () => {
    assert.equal(inRange('2.3.1', '< 2.3.2'), true);
    assert.equal(inRange('2.3.2', '< 2.3.2'), false);
    assert.equal(inRange('4.0.7', '>= 4.0.0, < 4.0.4'), false);
    assert.equal(inRange('4.0.3', '>= 4.0.0, < 4.0.4'), true);
    assert.equal(inRange('1.2.3', '= 1.2.3'), true);
    assert.equal(inRange('1.2.4', '<= 1.2.3'), false);
  });

  test('an unknown range fails loudly, never as safe', () => {
    assert.throws(() => inRange('1.0.0', '~1.0.0 || ^2'));
  });
});

describe('the lockfile', () => {
  test('reads every installed version, scoped and with peers', () => {
    const versions = readLockfile(LOCKFILE);
    assert.deepEqual([...versions.get('picomatch')], ['2.3.1', '4.0.7']);
    assert.deepEqual([...versions.get('@humanfs/node')], ['0.16.7']);
    assert.deepEqual([...versions.get('@vitest/browser')], ['5.0.5']);
    assert.deepEqual([...versions.get('ws')], ['8.22.1']);
  });

  test('ignores the importers section', () => {
    assert.equal(readLockfile(LOCKFILE).has('.'), false);
  });

  test('diffs by package', () => {
    const before = readLockfile(LOCKFILE);
    const after = readLockfile(LOCKFILE.replaceAll('ws@8.22.1', 'ws@8.23.0'));
    assert.deepEqual(diffLockfiles(before, after), [
      { name: 'ws', removed: ['8.22.1'], added: ['8.23.0'] },
    ]);
  });
});

describe('alerts', () => {
  const alerts = groupAlerts([
    rawAlert({ number: 204 }),
    rawAlert({
      number: 205,
      security_advisory: {
        severity: 'high',
        summary: 'Worse',
        ghsa_id: 'GHSA-2',
      },
    }),
    rawAlert({ number: 206, state: 'dismissed' }),
  ]);

  test('group open alerts by package', () => {
    assert.equal(alerts.length, 1);
    assert.deepEqual(
      alerts[0].alerts.map(({ number }) => number),
      [204, 205],
    );
    assert.equal(worstSeverity(alerts[0].alerts), 'high');
  });

  test('plan only the versions an alert covers', () => {
    const plan = planVersions({
      alerts: alerts[0].alerts,
      installed: ['4.0.7', '2.3.1'],
    });
    assert.deepEqual(plan, [
      {
        version: '2.3.1',
        alerts: [204, 205],
        target: '2.3.2',
        crossesMajor: false,
      },
      { version: '4.0.7', alerts: [], target: null, crossesMajor: false },
    ]);
  });

  test('the target clears every alert, not just the first', () => {
    const [plan] = planVersions({
      alerts: [
        { number: 1, range: '< 10.2.1', patched: '10.2.1' },
        { number: 2, range: '< 11.0.1', patched: '11.0.1' },
      ],
      installed: ['10.2.0'],
    });
    assert.equal(plan.target, '11.0.1');
    assert.equal(plan.crossesMajor, true);
  });

  test('a fix is proven by what is installed', () => {
    const covering = [{ range: '< 2.3.2' }];
    assert.deepEqual(
      stillVulnerable({ alerts: covering, installed: ['2.3.1', '4.0.7'] }),
      ['2.3.1'],
    );
    assert.deepEqual(
      stillVulnerable({ alerts: covering, installed: ['2.3.2', '4.0.7'] }),
      [],
    );
  });
});

describe('scope', () => {
  test('only dependency files and the run log', () => {
    assert.equal(isFixFile('pnpm-lock.yaml'), true);
    assert.equal(isFixFile('pnpm-workspace.yaml'), true);
    assert.equal(isFixFile('apps/portfolio/package.json'), true);
    assert.equal(isFixFile('packages/evals/runs/patch.json'), true);
    assert.equal(
      isFixFile('packages/evals/log/2026-12-15T090533Z-patch-picomatch.json'),
      true,
    );
    assert.equal(isFixFile('packages/evals/src/score.js'), false);
    assert.equal(isFixFile('packages/evals/logbook.json'), false);
    assert.equal(isFixFile('apps/portfolio/app/page.tsx'), false);
    assert.equal(isFixFile('.npmrc'), false);
  });

  test('records are not fixes, so a review never needs one', () => {
    assert.equal(isRecordFile('packages/evals/runs/patch.json'), true);
    assert.equal(isRecordFile('packages/evals/log/record.json'), true);
    assert.equal(isRecordFile('pnpm-lock.yaml'), false);
  });

  test('a branch name for a scoped package', () => {
    assert.equal(slugFor('@humanfs/node'), 'humanfs-node');
    assert.equal(slugFor('css-what'), 'css-what');
  });
});

describe('the review', () => {
  test('reads the verdict and its findings', () => {
    const report = `Checked 8.22.1 → 8.23.0.

VERDICT: FAIL
- [blocking] Drops Node 18 (https://example.com/changelog)
- [minor] A deprecation warning`;
    assert.deepEqual(readVerdict(report), {
      verdict: 'FAIL',
      findings: [
        {
          level: 'blocking',
          text: 'Drops Node 18 (https://example.com/changelog)',
        },
        { level: 'minor', text: 'A deprecation warning' },
      ],
    });
  });

  test('a mention of a verdict is not one', () => {
    assert.equal(readVerdict('I would say VERDICT: PASS later.').verdict, null);
  });
});

describe('the run log', () => {
  const state = {
    package: 'ws',
    startedAt: '2026-12-15T10:00:00.000Z',
    outcome: 'fixed',
    severity: 'high',
    alerts: [{ number: 226 }],
    versions: [{ version: '8.22.1' }],
    checks: [
      { passed: false, changes: [], reviewReasons: [] },
      {
        passed: true,
        changes: [{ name: 'ws', removed: ['8.22.1'], added: ['8.23.0'] }],
        reviewReasons: [],
      },
    ],
    reviews: [],
    gates: [
      { passed: false, seconds: 300 },
      { passed: true, seconds: 400 },
    ],
  };
  const cost = { seconds: 900, turns: 30, listCostUSD: 1.2, models: {} };

  test('summarizes what happened and what it cost', () => {
    const run = summarizeRun({ cost, session: 'one', state });
    assert.equal(run.outcome, 'fixed');
    assert.deepEqual(run.from, ['8.22.1']);
    assert.deepEqual(run.to, ['8.23.0']);
    assert.equal(run.checkAttempts, 2);
    assert.equal(run.gateAttempts, 2);
    assert.equal(run.gateSeconds, 700);
    assert.equal(run.reviewRequired, false);
    assert.equal(run.alsoChanged, 0);
    assert.equal(run.listCostUSD, 1.2);
  });

  test('a rerun replaces its entry', () => {
    const first = summarizeRun({ cost, session: 'one', state });
    const again = { ...first, turns: 40 };
    const other = { ...first, session: 'two' };
    assert.deepEqual(addRun([first, other], again), [other, again]);
  });
});
