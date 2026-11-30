import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  auditMemory,
  citedPulls,
  classifyCache,
  indexLinks,
  listCaches,
  parseMemory,
  withoutTablePadding,
} from './tidy.js';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2026-11-30T12:00:00Z');
const OLD = NOW - 30 * DAY;
const branchEntry = (owner) => ({
  path: `node_modules/.cache/x/${owner}`,
  kind: /** @type {const} */ ('branch'),
  owner,
});
const classify = (overrides) =>
  classifyCache({
    entry: branchEntry('spec/chip'),
    modified: OLD,
    now: NOW,
    pulls: [],
    branches: new Set(),
    current: 'main',
    ...overrides,
  });

const temporary = mkdtempSync(join(tmpdir(), 'tidy-'));
after(() => rmSync(temporary, { recursive: true, force: true }));

describe('caches', () => {
  it('names each cache folder’s owning branch', () => {
    const root = join(temporary, 'cache');
    for (const folder of [
      'skills/spec/chip',
      'implement/chip',
      'spec/chip',
      'sync-tokens/20261130-1015',
      'sync-icons/20261111-1225',
      'review/chip',
      'build/chip',
      'prettier',
    ]) {
      mkdirSync(join(root, folder), { recursive: true });
    }
    writeFileSync(join(root, 'review/active.json'), '{}');
    const owners = Object.fromEntries(
      listCaches(root).map((entry) => [
        entry.path.slice(root.length + 1),
        `${entry.kind} ${entry.owner}`,
      ]),
    );
    assert.deepEqual(owners, {
      build: 'legacy null',
      'implement/chip': 'branch implement/chip',
      prettier: 'unknown null',
      'review/chip': 'review null',
      'skills/spec/chip': 'branch spec/chip',
      'spec/chip': 'branch spec/chip',
      'sync-icons/20261111-1225': 'branch icons/sync-20261111-1225',
      'sync-tokens/20261130-1015': 'branch tokens/sync-20261130-1015',
    });
  });

  it('calls a cache stale once its branch’s latest PR merged or closed', () => {
    const merged = classify({
      pulls: [{ number: 9, state: 'MERGED', headRefName: 'spec/chip' }],
    });
    assert.deepEqual(merged, { stale: true, reason: 'PR #9 merged' });
    assert.equal(
      classify({
        pulls: [{ number: 9, state: 'CLOSED', headRefName: 'spec/chip' }],
      }).stale,
      true,
    );
  });

  it('keeps a cache whose branch reopened as a newer PR', () => {
    const result = classify({
      pulls: [
        { number: 9, state: 'MERGED', headRefName: 'spec/chip' },
        { number: 12, state: 'OPEN', headRefName: 'spec/chip' },
      ],
    });
    assert.deepEqual(result, { stale: false, reason: 'PR #12 is open' });
  });

  it('keeps a cache used recently, on the current branch, or with unknown PRs', () => {
    const merged = [{ number: 9, state: 'MERGED', headRefName: 'spec/chip' }];
    assert.equal(
      classify({ pulls: merged, modified: NOW - DAY }).reason,
      'used 1 day ago',
    );
    assert.equal(
      classify({ pulls: merged, current: 'spec/chip' }).stale,
      false,
    );
    assert.equal(classify({ pulls: null }).stale, false);
  });

  it('keeps a branch with no PR, and drops one that’s gone', () => {
    assert.equal(classify({ branches: new Set(['spec/chip']) }).stale, false);
    assert.equal(classify({}).stale, true);
  });

  it('drops retired skill folders and old reviews, and never an unknown folder', () => {
    const entry = (kind) => ({ path: 'x', kind, owner: null });
    assert.equal(
      classify({ entry: entry('legacy'), modified: NOW }).stale,
      true,
    );
    assert.equal(classify({ entry: entry('review') }).stale, true);
    assert.equal(
      classify({ entry: entry('review'), modified: NOW }).stale,
      false,
    );
    assert.equal(classify({ entry: entry('unknown') }).stale, false);
  });
});

describe('memory', () => {
  it('reads PR numbers, but not hex colors or anchors', () => {
    assert.deepEqual(
      citedPulls('PR #133, #84 and #133 again; not #76051E, a&#39; or x#12'),
      [84, 133],
    );
  });

  it('reads a memory’s front matter, nested or not', () => {
    const memory = parseMemory(
      '---\nname: chip-status\ndescription: Chip is done\nmetadata:\n  type: project\n---\n\nBody',
    );
    assert.deepEqual(memory, {
      name: 'chip-status',
      description: 'Chip is done',
      type: 'project',
      body: '\nBody',
    });
  });

  it('finds landed memories and index drift', () => {
    const directory = join(temporary, 'memory');
    mkdirSync(directory);
    writeFileSync(
      join(directory, 'MEMORY.md'),
      '- [Chip](chip.md) — done\n- [Gone](gone.md) — deleted\n',
    );
    writeFileSync(
      join(directory, 'chip.md'),
      '---\ntype: project\n---\nPR #19',
    );
    writeFileSync(join(directory, 'loose.md'), '---\ntype: user\n---\nPR #10');
    const { index, memories } = auditMemory({
      directory,
      pulls: [
        { number: 19, state: 'MERGED', headRefName: 'a' },
        { number: 10, state: 'OPEN', headRefName: 'b' },
      ],
      now: Date.now(),
    });
    assert.deepEqual(index.missing, ['gone.md']);
    assert.deepEqual(index.unindexed, ['loose.md']);
    const landed = Object.fromEntries(
      memories.map((memory) => [memory.file, memory.allLanded]),
    );
    assert.deepEqual(landed, { 'chip.md': true, 'loose.md': false });
  });

  it('reads the index’s links', () => {
    assert.deepEqual(indexLinks('- [A](a.md) x\n- [B](b-c.md)'), [
      'a.md',
      'b-c.md',
    ]);
  });
});

describe('specs', () => {
  it('measures tables without their padding', () => {
    assert.equal(
      withoutTablePadding([
        'Intro.',
        '| ID  | Decision          |',
        '| :-- | :---------------- |',
        '| D1  | `a \\| b` is kept |',
      ]),
      ['Intro.', '|ID|Decision|', '|:-|:-|', '|D1|`a \\| b` is kept|'].join(
        '\n',
      ),
    );
  });
});
