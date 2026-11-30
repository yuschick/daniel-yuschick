import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { project } from '../../_shared/scripts/project.js';
import { parseSpec } from '../../_shared/scripts/spec.js';
import { git } from '../../_shared/scripts/verification.js';

/*
 ** Measures the records the flow leaves behind (Claude's memory, spec
 ** Decisions and the skills' caches) and attaches the evidence /tidy judges
 ** them by. It decides nothing about memory or specs; for caches it decides
 ** only what's provably stale, and prune-caches.js deletes nothing else.
 */

/** Signals, not limits: going over one makes a record worth a look. */
export const BUDGETS = /** @type {const} */ ({
  indexLines: 150,
  indexLineChars: 150,
  memoryBytes: 3000,
  decisionChars: 600,
  decisionsBytes: 12000,
  graceDays: 7,
});

export const CACHE_ROOT = 'node_modules/.cache';

/** Cache folders written under names the skills no longer use. */
export const LEGACY_CACHES = /** @type {const} */ ([
  'build',
  'figma-to-code',
  'spec-check.log',
]);

/** Each cache folder's owning branch, from the folder's name. */
const BRANCH_OF = {
  implement: (name) => `implement/${name}`,
  spec: (name) => `spec/${name}`,
  'sync-tokens': (name) => `tokens/sync-${name}`,
  'sync-icons': (name) => `icons/sync-${name}`,
};

const DAY = 24 * 60 * 60 * 1000;

/** @typedef {{ number: number, state: string, headRefName: string, mergedAt?: string | null, closedAt?: string | null }} PullRequest */
/** @typedef {{ path: string, kind: 'branch' | 'review' | 'legacy' | 'unknown', owner: string | null }} CacheEntry */

/** @returns {PullRequest[] | null} Every PR, or null when no `gh` runs. */
export function loadPullRequests() {
  const args = [
    'pr',
    'list',
    '--state',
    'all',
    '--limit',
    '1000',
    '--json',
    'number,state,headRefName,mergedAt,closedAt',
  ];
  for (const gh of project.gh) {
    const result = spawnSync(gh, args, { encoding: 'utf8' });
    if (result.status === 0) return JSON.parse(result.stdout);
  }
  return null;
}

/** @returns {Set<string>} Local and remote branch names, without `origin/`. */
export function loadBranches() {
  const { output } = git(['branch', '--all', '--format=%(refname:short)']);
  return new Set(
    output
      .split('\n')
      .filter(Boolean)
      .map((branch) => branch.replace(/^origin\//, '')),
  );
}

/** @param {string} path The newest modification time of a file or anything in a folder. */
export function newestModified(path) {
  const stats = statSync(path);
  if (!stats.isDirectory()) return stats.mtimeMs;
  let newest = stats.mtimeMs;
  for (const entry of readdirSync(path)) {
    newest = Math.max(newest, newestModified(join(path, entry)));
  }
  return newest;
}

/** @param {string} path */
export function sizeOf(path) {
  const stats = statSync(path);
  if (!stats.isDirectory()) return stats.size;
  return readdirSync(path).reduce(
    (total, entry) => total + sizeOf(join(path, entry)),
    0,
  );
}

const folders = (path) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

/**
 * @param {string} [root]
 * @returns {CacheEntry[]}
 */
export function listCaches(root = CACHE_ROOT) {
  if (!existsSync(root)) return [];
  const entries = [];
  for (const top of readdirSync(root)) {
    const path = `${root}/${top}`;
    if (LEGACY_CACHES.includes(/** @type {any} */ (top))) {
      entries.push({ path, kind: 'legacy', owner: null });
    } else if (top === 'skills') {
      for (const prefix of folders(path)) {
        for (const name of folders(`${path}/${prefix}`)) {
          entries.push({
            path: `${path}/${prefix}/${name}`,
            kind: 'branch',
            owner: `${prefix}/${name}`,
          });
        }
      }
    } else if (top in BRANCH_OF) {
      for (const name of folders(path)) {
        entries.push({
          path: `${path}/${name}`,
          kind: 'branch',
          owner: BRANCH_OF[top](name),
        });
      }
    } else if (top === 'review') {
      // Files at the top of review/, such as its guard, belong to no review.
      for (const name of folders(path)) {
        entries.push({ path: `${path}/${name}`, kind: 'review', owner: null });
      }
    } else {
      entries.push({ path, kind: 'unknown', owner: null });
    }
  }
  return entries;
}

/**
 * @param {PullRequest[]} pulls
 * @param {string} branch
 */
const latestPull = (pulls, branch) =>
  pulls
    .filter((pull) => pull.headRefName === branch)
    .sort((first, second) => second.number - first.number)[0];

/**
 * Stale means provably finished with: its branch merged, closed or gone, or
 * its folder named for a retired skill. Anything else is kept.
 *
 * @param {{ entry: CacheEntry, modified: number, now: number, pulls: PullRequest[] | null, branches: Set<string>, current: string, graceDays?: number }} options
 * @returns {{ stale: boolean, reason: string }}
 */
export function classifyCache({
  entry,
  modified,
  now,
  pulls,
  branches,
  current,
  graceDays = BUDGETS.graceDays,
}) {
  if (entry.kind === 'unknown') {
    return { stale: false, reason: 'not a skill cache; left alone' };
  }
  if (entry.kind === 'legacy') {
    return { stale: true, reason: 'written under a retired skill name' };
  }
  const ageDays = Math.floor((now - modified) / DAY);
  if (ageDays < graceDays) {
    const when =
      ageDays === 0 ? 'today' : `${ageDays} day${ageDays === 1 ? '' : 's'} ago`;
    return { stale: false, reason: `used ${when}` };
  }
  if (entry.kind === 'review') {
    return { stale: true, reason: `a review last used ${ageDays} days ago` };
  }
  const branch = /** @type {string} */ (entry.owner);
  if (branch === current) {
    return { stale: false, reason: 'the current branch' };
  }
  if (pulls === null) {
    return { stale: false, reason: 'PR states unknown: no gh ran' };
  }
  const pull = latestPull(pulls, branch);
  if (pull?.state === 'OPEN') {
    return { stale: false, reason: `PR #${pull.number} is open` };
  }
  if (pull) {
    return {
      stale: true,
      reason: `PR #${pull.number} ${pull.state === 'MERGED' ? 'merged' : 'closed unmerged'}`,
    };
  }
  if (branches.has(branch)) {
    return { stale: false, reason: `branch ${branch} exists with no PR` };
  }
  return { stale: true, reason: `branch ${branch} is gone, with no PR` };
}

/**
 * PR numbers a text cites, as `#123`. A hex color such as `#76051E` isn't one.
 *
 * @param {string} text
 * @returns {number[]}
 */
export function citedPulls(text) {
  const numbers = [
    ...text.matchAll(/(?<![\w&])#(\d{2,5})(?![0-9A-Za-z])/g),
  ].map((match) => Number(match[1]));
  return [...new Set(numbers)].sort((first, second) => first - second);
}

/** @param {string} markdown A memory file. */
export function parseMemory(markdown) {
  const frontMatter = markdown.match(/^---\n([\s\S]*?)\n---\n?/);
  const field = (name) =>
    frontMatter?.[1]
      .match(new RegExp(`^\\s*${name}:\\s*(.+)$`, 'm'))?.[1]
      .trim() ?? null;
  return {
    name: field('name'),
    description: field('description'),
    type: field('type'),
    body: frontMatter ? markdown.slice(frontMatter[0].length) : markdown,
  };
}

/** @param {string} markdown The memory index. */
export function indexLinks(markdown) {
  return [...markdown.matchAll(/\]\(([^)\s]+\.md)\)/g)].map(
    (match) => match[1],
  );
}

/**
 * @param {{ directory: string, pulls: PullRequest[] | null, now: number }} options
 */
export function auditMemory({ directory, pulls, now }) {
  const indexPath = join(directory, 'MEMORY.md');
  const index = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : '';
  const lines = index.split('\n').filter((line) => line.trim());
  const linked = new Set(indexLinks(index));
  const files = readdirSync(directory).filter(
    (file) => file.endsWith('.md') && file !== 'MEMORY.md',
  );
  const stateOf = new Map(
    (pulls ?? []).map((pull) => [pull.number, pull.state]),
  );

  const memories = files.map((file) => {
    const path = join(directory, file);
    const text = readFileSync(path, 'utf8');
    const { type } = parseMemory(text);
    const cited = citedPulls(text).map((number) => ({
      number,
      state: stateOf.get(number) ?? 'UNKNOWN',
    }));
    return {
      file,
      type,
      bytes: Buffer.byteLength(text),
      ageDays: Math.floor((now - statSync(path).mtimeMs) / DAY),
      pulls: cited,
      allLanded:
        cited.length > 0 &&
        cited.every((pull) => ['MERGED', 'CLOSED'].includes(pull.state)),
    };
  });

  return {
    index: {
      lines: lines.length,
      bytes: Buffer.byteLength(index),
      longLines: lines
        .filter((line) => line.length > BUDGETS.indexLineChars)
        .map((line) => indexLinks(line)[0] ?? line.slice(0, 40)),
      missing: [...linked].filter((file) => !files.includes(file)),
      unindexed: files.filter((file) => !linked.has(file)),
    },
    memories: memories.sort((first, second) => second.bytes - first.bytes),
  };
}

/**
 * A section's text as it would read with no table padding. Prettier pads
 * every cell to its column's widest, so one long decision can double the
 * bytes of every row; a budget should measure what was written, not that.
 *
 * @param {string[]} lines A section's text, line by line
 * @returns {string}
 */
export function withoutTablePadding(lines) {
  return lines
    .map((line) =>
      line.trimStart().startsWith('|')
        ? line
            .trim()
            .split(/(?<!\\)\|/)
            .map((cell) => cell.trim().replace(/^(:?)-+(:?)$/, '$1-$2'))
            .join('|')
        : line,
    )
    .join('\n');
}

/** @param {{ root?: string }} [options] */
export function auditSpecs({ root = project.paths.specs } = {}) {
  if (!existsSync(root)) return [];
  return folders(root)
    .map((component) => ({
      component,
      path: `${root}/${component}/${component}.md`,
    }))
    .filter(({ path }) => existsSync(path))
    .map(({ component, path }) => {
      const markdown = readFileSync(path, 'utf8');
      const { sections } = parseSpec(markdown);
      const bytesOf = (name) =>
        Buffer.byteLength(withoutTablePadding(sections.get(name)?.text ?? []));
      const [header, ...rows] = sections.get('Decisions')?.rows ?? [];
      const column = (name) => header?.indexOf(name) ?? -1;
      const decisions = rows.map((row) => ({
        id: row[column('ID')],
        chars: (row[column('Decision')] ?? '').length,
      }));
      return {
        component,
        bytes: Buffer.byteLength(markdown),
        figmaTokensBytes: bytesOf('Figma tokens'),
        decisionsBytes: bytesOf('Decisions'),
        decisions: decisions.length,
        longDecisions: decisions
          .filter((decision) => decision.chars > BUDGETS.decisionChars)
          .map((decision) => decision.id),
      };
    });
}
