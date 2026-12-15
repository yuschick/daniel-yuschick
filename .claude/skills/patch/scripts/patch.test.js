import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, test } from 'node:test';

import {
  compareVersions,
  diffLockfiles,
  groupAlerts,
  inRange,
  isFixFile,
  isRecordFile,
  isTestFile,
  itemArgument,
  itemFlag,
  kindOf,
  planVersions,
  readLockfile,
  readVerdict,
  reviewReasons,
  runFile,
  slugFor,
  stillVulnerable,
  workerPrompt,
  workspaceOf,
  worstSeverity,
} from './patch.js';
import { summarizeRun } from './record-session.js';
import { readReportFolder } from './save-report.js';
import { compareSites, normalize, readSite } from './site.js';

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

describe('items', () => {
  test('a package or a code-scanning alert', () => {
    assert.equal(itemArgument(['--package', '@humanfs/node']), '@humanfs/node');
    assert.equal(itemArgument(['--alert', '2']), 'alert-2');
    assert.throws(() => itemArgument(['--alert', 'two']));
    assert.equal(kindOf('alert-2'), 'code');
    assert.equal(kindOf('ws'), 'dependency');
    assert.equal(itemFlag('alert-2'), '--alert 2');
    assert.equal(itemFlag('ws'), '--package ws');
  });

  test('a branch and a run file for a scoped package', () => {
    assert.equal(slugFor('@humanfs/node'), 'humanfs-node');
    assert.equal(
      runFile({ startedAt: '2026-12-15T08:48:03.433Z', item: '@humanfs/node' }),
      'packages/evals/runs/patch/2026-12-15T084803Z-humanfs-node.json',
    );
  });

  test('a worker prompt starts with its item, which the run log finds it by', () => {
    const prompt = workerPrompt('alert-2');
    assert.match(prompt, /^Item: alert-2\n/);
    assert.match(prompt, /--alert 2/);
  });
});

describe('scope', () => {
  test('a dependency fix: dependency files and its records only', () => {
    assert.equal(isFixFile('pnpm-lock.yaml'), true);
    assert.equal(isFixFile('pnpm-workspace.yaml'), true);
    assert.equal(isFixFile('apps/portfolio/package.json'), true);
    assert.equal(
      isFixFile('packages/evals/runs/patch/2026-12-15T084803Z-ws.json'),
      true,
    );
    assert.equal(
      isFixFile('packages/evals/log/2026-12-15T090533Z-patch-ws.json'),
      true,
    );
    assert.equal(isFixFile('packages/evals/src/score.js'), false);
    assert.equal(isFixFile('packages/evals/logbook.json'), false);
    assert.equal(isFixFile('apps/portfolio/app/page.tsx'), false);
    assert.equal(isFixFile('.npmrc'), false);
  });

  test('records are not fixes, so a review never needs one', () => {
    assert.equal(isRecordFile('packages/evals/runs/patch/run.json'), true);
    assert.equal(isRecordFile('packages/evals/log/record.json'), true);
    assert.equal(isRecordFile('packages/evals/runs/patchwork.json'), false);
    assert.equal(isRecordFile('pnpm-lock.yaml'), false);
  });

  test('a code fix stays in its workspace, with a test', () => {
    assert.equal(workspaceOf('packages/evals/src/score.js'), 'packages/evals');
    assert.equal(
      workspaceOf('packages/tokens/scripts/diff-tokens.js'),
      'packages/tokens',
    );
    assert.equal(workspaceOf('apps/portfolio/app/page.tsx'), 'apps/portfolio');
    assert.equal(workspaceOf('.github/workflows/ci.yml'), '.github/workflows');
    assert.equal(isTestFile('packages/evals/src/score.test.js'), true);
    assert.equal(isTestFile('packages/react/src/Button.test.tsx'), true);
    assert.equal(isTestFile('packages/evals/src/score.js'), false);
  });
});

describe('the site', () => {
  const site = (pages, assets = { 'js:aaa': 1, 'css:bbb': 1 }) => ({
    pages,
    assets,
  });

  test('masks the build ID and hashed names, never the words', () => {
    const html =
      '<script src="/_next/static/chunks/0a1b2c3d4e5f.js"></script><p>abc12345 words</p>BUILD99';
    assert.equal(
      normalize(html, 'BUILD99'),
      '<script src="/_next/static/chunks/[hash].js"></script><p>abc12345 words</p>[build]',
    );
  });

  test('two identical builds are unchanged', () => {
    const before = site({ 'about.html': 'x1', 'about.rsc': 'x2' });
    assert.deepEqual(compareSites(before, before), {
      isUnchanged: true,
      pages: [],
      assets: { css: 0, js: 0 },
    });
  });

  test('a changed, added or removed page is a change', () => {
    const result = compareSites(
      site({ 'about.html': 'x1', 'old.html': 'x3' }),
      site({ 'about.html': 'y1', 'new.html': 'x4' }),
    );
    assert.equal(result.isUnchanged, false);
    assert.deepEqual(result.pages, [
      { page: 'about.html', change: 'changed' },
      { page: 'new.html', change: 'added' },
      { page: 'old.html', change: 'removed' },
    ]);
  });

  test('reads one build, not the ID folders earlier builds left behind', () => {
    const folder = mkdtempSync(path.join(tmpdir(), 'patch-site-'));
    const put = (file, text) => {
      mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
      writeFileSync(path.join(folder, file), text);
    };
    put('BUILD_ID', 'NEW1');
    put(
      'server/app/about.html',
      '<p>About</p><script src="/_next/static/NEW1/x.js">',
    );
    put('server/app/about.rsc', 'payload');
    put('server/app/data.json', 'not a page');
    put('static/chunks/a1b2c3d4e5.js', 'console.log(1)');
    put('static/css/f6e5d4c3b2.css', 'p{}');
    put('static/NEW1/_buildManifest.js', 'self.__BUILD=1');
    put('static/OLD9/_buildManifest.js', 'self.__BUILD=0');
    try {
      const site = readSite(folder);
      assert.deepEqual(Object.keys(site.pages).sort(), [
        'about.html',
        'about.rsc',
      ]);
      assert.equal(
        Object.values(site.assets).reduce((sum, count) => sum + count, 0),
        3,
      );
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  });

  test('a changed script is a change even when every page matches', () => {
    const result = compareSites(
      site({ 'about.html': 'x1' }),
      site({ 'about.html': 'x1' }, { 'js:ccc': 1, 'css:bbb': 1 }),
    );
    assert.equal(result.isUnchanged, false);
    assert.deepEqual(result.assets, { css: 0, js: 2 });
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

describe('the review', () => {
  test('a reviewer’s own prompt names its report folder', () => {
    const transcript = [
      JSON.stringify({
        type: 'user',
        message: {
          content: 'Item: ws\nReport folder: /state/ws/review-1\n\nFollow …',
        },
      }),
      JSON.stringify({
        type: 'user',
        message: { content: 'Report folder: /elsewhere' },
      }),
    ].join('\n');
    assert.equal(readReportFolder(transcript), '/state/ws/review-1');
    assert.equal(readReportFolder('not json'), null);
  });

  test('a changed site always needs a review', () => {
    const base = {
      checks: [{ passed: true, reviewReasons: [] }],
      gates: [
        {
          passed: true,
          site: { isUnchanged: true, pages: [], assets: { css: 0, js: 0 } },
        },
      ],
    };
    assert.deepEqual(reviewReasons(base), []);
    const changed = {
      ...base,
      gates: [
        {
          passed: true,
          site: {
            isUnchanged: false,
            pages: [{ page: 'about.html' }],
            assets: { css: 1, js: 0 },
          },
        },
      ],
    };
    assert.deepEqual(reviewReasons(changed), [
      'the built site changed (1 page files, 1 CSS files)',
    ]);
  });
});

describe('the run log', () => {
  const state = {
    item: 'ws',
    kind: 'dependency',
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
      { passed: false, seconds: 300, site: null },
      {
        passed: true,
        seconds: 400,
        site: { isUnchanged: true, pages: [], assets: { css: 0, js: 0 } },
      },
    ],
  };
  const cost = { seconds: 900, turns: 30, listCostUSD: 1.2, models: {} };

  test('summarizes what happened, whether the site changed, and what it cost', () => {
    const run = summarizeRun({
      cost,
      mode: 'sweep',
      session: 'one',
      state,
      sweep: '20261215-1000',
    });
    assert.equal(run.item, 'ws');
    assert.equal(run.mode, 'sweep');
    assert.equal(run.sweep, '20261215-1000');
    assert.equal(run.outcome, 'fixed');
    assert.deepEqual(run.from, ['8.22.1']);
    assert.deepEqual(run.to, ['8.23.0']);
    assert.equal(run.alsoChanged, 0);
    assert.equal(run.siteUnchanged, true);
    assert.equal(run.reviewRequired, false);
    assert.equal(run.checkAttempts, 2);
    assert.equal(run.gateAttempts, 2);
    assert.equal(run.gateSeconds, 700);
    assert.equal(run.listCostUSD, 1.2);
  });

  test('a code fix keeps its rule and file instead of versions', () => {
    const code = {
      ...state,
      item: 'alert-2',
      kind: 'code',
      alert: {
        number: 2,
        rule: 'js/incomplete-sanitization',
        path: 'packages/tokens/scripts/diff-tokens.js',
      },
      checks: [
        {
          passed: true,
          changes: [],
          reviewReasons: ['a code fix is always reviewed'],
        },
      ],
      reviews: [{ verdict: 'PASS' }],
    };
    const run = summarizeRun({
      cost,
      mode: 'single',
      session: 'one',
      state: code,
      sweep: null,
    });
    assert.deepEqual(run.alerts, [2]);
    assert.equal(run.rule, 'js/incomplete-sanitization');
    assert.equal(run.from, undefined);
    assert.equal(run.reviewRequired, true);
    assert.deepEqual(run.reviewVerdicts, ['PASS']);
  });
});
