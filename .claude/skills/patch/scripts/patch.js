import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';

/*
 ** What /patch knows about a package: its open alerts, the versions the
 ** lockfile installs, which of them an alert covers, and what the fix changed.
 ** The scripts read and write one state file per package, so every step checks
 ** the one before it, and the run log is written from what happened.
 */

export const STATE_ROOT = 'node_modules/.cache/skills/patch';
export const LOCKFILE = 'pnpm-lock.yaml';
export const WORKSPACE = 'pnpm-workspace.yaml';
export const REVIEW_ROUNDS = 2;

const SEVERITIES = ['low', 'medium', 'high', 'critical'];

/** `@humanfs/node` → `humanfs-node`, for a branch and a folder. */
export const slugFor = (name) =>
  name
    .replace(/^@/, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .toLowerCase();

export const branchFor = (name) => `patch/${slugFor(name)}`;

// Versions

/** @param {string} version */
export function parseVersion(version) {
  const [core, pre = ''] = version.trim().replace(/^v/, '').split(/-(.*)/s);
  const parts = core.split('.').map((part) => Number.parseInt(part, 10) || 0);
  while (parts.length < 3) parts.push(0);
  return { parts: parts.slice(0, 3), pre };
}

/** Negative when `left` is older, as a sort comparator. */
export function compareVersions(left, right) {
  const one = parseVersion(left);
  const two = parseVersion(right);
  for (const index of [0, 1, 2]) {
    if (one.parts[index] !== two.parts[index]) {
      return one.parts[index] - two.parts[index];
    }
  }
  // A prerelease comes before its release
  if (one.pre === two.pre) return 0;
  if (!one.pre) return 1;
  if (!two.pre) return -1;
  return one.pre < two.pre ? -1 : 1;
}

export const majorOf = (version) => parseVersion(version).parts[0];

/**
 * Whether a version is in a GitHub advisory range, such as `>= 2.0.0, < 2.3.2`.
 *
 * @param {string} version
 * @param {string} range
 */
export function inRange(version, range) {
  return range.split(',').every((comparator) => {
    const match = comparator.trim().match(/^(<=|>=|<|>|=)?\s*(\S+)$/);
    if (!match) throw new Error(`Unknown version range: ${range}`);
    const [, operator = '=', bound] = match;
    const order = compareVersions(version, bound);
    return {
      '<': order < 0,
      '<=': order <= 0,
      '>': order > 0,
      '>=': order >= 0,
      '=': order === 0,
    }[operator];
  });
}

// The lockfile

/**
 * Every installed version of every package, from the `packages:` and
 * `snapshots:` keys of a pnpm lockfile.
 *
 * @param {string} text
 * @returns {Map<string, Set<string>>}
 */
export function readLockfile(text) {
  const versions = new Map();
  let isListing = false;
  for (const line of text.split('\n')) {
    if (/^\S/.test(line)) {
      isListing = /^(packages|snapshots):/.test(line);
      continue;
    }
    const key = isListing && line.match(/^ {2}(['"]?)([^\s'"]+?)\1:/)?.[2];
    if (!key) continue;
    const spec = key.replace(/\(.*$/, '');
    const at = spec.lastIndexOf('@');
    if (at <= 0) continue;
    const name = spec.slice(0, at);
    if (!versions.has(name)) versions.set(name, new Set());
    versions.get(name).add(spec.slice(at + 1));
  }
  return versions;
}

/** What changed between two lockfiles, by package. */
export function diffLockfiles(before, after) {
  const names = new Set([...before.keys(), ...after.keys()]);
  const changes = [];
  for (const name of [...names].sort()) {
    const was = before.get(name) ?? new Set();
    const now = after.get(name) ?? new Set();
    const removed = [...was].filter((version) => !now.has(version));
    const added = [...now].filter((version) => !was.has(version));
    if (removed.length + added.length > 0) {
      changes.push({
        name,
        removed: removed.sort(compareVersions),
        added: added.sort(compareVersions),
      });
    }
  }
  return changes;
}

// Alerts

/**
 * One package's alerts, from the Dependabot API's open alerts.
 *
 * @param {any[]} raw
 */
export function groupAlerts(raw) {
  const packages = new Map();
  for (const alert of raw) {
    if (alert.state !== 'open') continue;
    const name = alert.dependency.package.name;
    const entry = packages.get(name) ?? {
      name,
      ecosystem: alert.dependency.package.ecosystem,
      alerts: [],
    };
    entry.alerts.push({
      number: alert.number,
      url: alert.html_url,
      severity: alert.security_advisory.severity,
      summary: alert.security_advisory.summary,
      ghsa: alert.security_advisory.ghsa_id,
      range: alert.security_vulnerability.vulnerable_version_range,
      patched: alert.security_vulnerability.first_patched_version?.identifier,
      manifest: alert.dependency.manifest_path,
    });
    packages.set(name, entry);
  }
  return [...packages.values()];
}

export const worstSeverity = (alerts) =>
  alerts
    .map(({ severity }) => severity)
    .sort((one, two) => SEVERITIES.indexOf(two) - SEVERITIES.indexOf(one))[0];

/**
 * Each installed version, the alerts that cover it, and the lowest version
 * that leaves all of them. `crossesMajor` means that version is a new major,
 * which a parent's range rarely allows.
 *
 * @param {{ alerts: any[], installed: string[] }} options
 */
export function planVersions({ alerts, installed }) {
  return [...installed].sort(compareVersions).map((version) => {
    const covering = alerts.filter(({ range }) => inRange(version, range));
    const target = covering
      .map(({ patched }) => patched)
      .filter(Boolean)
      .sort(compareVersions)
      .at(-1);
    return {
      version,
      alerts: covering.map(({ number }) => number),
      target: target ?? null,
      crossesMajor: target ? majorOf(target) !== majorOf(version) : false,
    };
  });
}

/**
 * The versions an open alert still covers. Empty means the package is fixed.
 *
 * @param {{ alerts: any[], installed: Iterable<string> }} options
 */
export const stillVulnerable = ({ alerts, installed }) =>
  [...installed].filter((version) =>
    alerts.some(({ range }) => inRange(version, range)),
  );

// Review

/**
 * The verdict and findings of a dependency-reviewer report.
 *
 * @param {string} report
 */
export function readVerdict(report) {
  const verdict = report.match(/^VERDICT:\s*(PASS|FAIL)\b/m)?.[1];
  const findings = [...report.matchAll(/^- \[(blocking|minor)\] (.+)$/gm)].map(
    ([, level, text]) => ({ level, text }),
  );
  return { verdict: verdict ?? null, findings };
}

// GitHub, pnpm and git

/** Runs `gh` with JSON output, trying each command in the profile. */
export function runGh(args) {
  let last = '';
  for (const gh of project.gh) {
    const result = spawnSync(gh, args, { encoding: 'utf8' });
    if (result.status === 0)
      return { ok: true, json: JSON.parse(result.stdout) };
    last = `${result.stdout}${result.stderr}`.trim();
  }
  return { ok: false, error: last };
}

export function fetchAlerts() {
  const result = runGh([
    'api',
    '--paginate',
    'repos/{owner}/{repo}/dependabot/alerts?state=open&per_page=100',
  ]);
  if (!result.ok)
    throw new Error(`Couldn’t read Dependabot alerts: ${result.error}`);
  return groupAlerts(result.json);
}

/** Open code-scanning alerts, or null when code scanning hasn’t run. */
export function fetchCodeScanning() {
  const result = runGh([
    'api',
    'repos/{owner}/{repo}/code-scanning/alerts?state=open&per_page=100',
  ]);
  return result.ok ? result.json : null;
}

export function fetchDependabotPulls() {
  const result = runGh([
    'pr',
    'list',
    '--author',
    'app/dependabot',
    '--state',
    'open',
    '--json',
    'number,title,url,headRefName',
  ]);
  return result.ok ? result.json : [];
}

/** When each version of a package was published, from the registry. */
export function publishTimes(name) {
  const result = spawnSync('pnpm', ['view', name, 'time', '--json'], {
    encoding: 'utf8',
  });
  if (result.status !== 0) return null;
  try {
    return JSON.parse(result.stdout);
  } catch {
    return null;
  }
}

export const baseRef = () => `origin/${project.defaultBranch}`;

/** The default branch's lockfile, where this branch started from. */
export function readBaseLockfile() {
  const base = git(['merge-base', 'HEAD', baseRef()]).output || baseRef();
  const result = spawnSync('git', ['show', `${base}:${LOCKFILE}`], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0)
    throw new Error(`Couldn’t read ${LOCKFILE} at ${base}.`);
  return readLockfile(result.stdout);
}

/** Files changed since the default branch, committed or not. */
export function changedFiles() {
  const base = git(['merge-base', 'HEAD', baseRef()]).output || baseRef();
  const committed = git(['diff', '--name-only', base]).output;
  const untracked = git(['ls-files', '--others', '--exclude-standard']).output;
  return [
    ...new Set(`${committed}\n${untracked}`.split('\n').filter(Boolean)),
  ].sort();
}

/**
 * What a run records rather than fixes: its own log, and the conformance
 * record /pr commits before it verifies.
 */
export const isRecordFile = (file) =>
  file === project.patch.runs ||
  file.startsWith(`${project.paths.evalsLog.replace(/\/$/, '')}/`);

/** The files a dependency fix may change, and the records of its run. */
export function isFixFile(file) {
  return (
    file === LOCKFILE ||
    file === WORKSPACE ||
    isRecordFile(file) ||
    path.basename(file) === 'package.json'
  );
}

/**
 * A fingerprint of everything that decides what installs: the lockfile, the
 * workspace settings and every manifest. Gates and a review hold only for it.
 */
export function fixHash() {
  const manifests = git(['ls-files', '--', '*package.json'])
    .output.split('\n')
    .filter(Boolean);
  const hash = createHash('sha256');
  for (const file of [LOCKFILE, WORKSPACE, ...manifests.sort()]) {
    hash.update(file);
    hash.update(existsSync(file) ? readFileSync(file) : 'missing');
  }
  return hash.digest('hex').slice(0, 16);
}

// State

export const stateFolder = (name) => path.join(STATE_ROOT, slugFor(name));
const statePath = (name) => path.join(stateFolder(name), 'state.json');

export function readState(name) {
  const file = statePath(name);
  if (!existsSync(file)) {
    throw new Error(
      `No triage for ${name}. Run triage.js --package ${name} first.`,
    );
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function writeState(state) {
  mkdirSync(stateFolder(state.package), { recursive: true });
  writeFileSync(
    statePath(state.package),
    `${JSON.stringify(state, null, 2)}\n`,
  );
}

/** The package a `patch/<slug>` branch is for, from its state. */
export function packageForBranch(branch) {
  const slug = branch.replace(/^patch\//, '');
  const file = path.join(STATE_ROOT, slug, 'state.json');
  if (slug === branch || !existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')).package;
}

/** Reads `--package <name>` from the arguments. */
export function packageArgument(argv = process.argv.slice(2)) {
  const index = argv.indexOf('--package');
  const name = index === -1 ? null : argv[index + 1];
  if (!name) throw new Error('Usage: --package <name>');
  return name;
}

export const readJson = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback;
