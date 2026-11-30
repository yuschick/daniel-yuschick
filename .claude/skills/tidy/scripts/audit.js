import { parseArgs } from 'node:util';

import { git } from '../../_shared/scripts/verification.js';
import {
  auditMemory,
  auditSpecs,
  BUDGETS,
  classifyCache,
  listCaches,
  loadBranches,
  loadPullRequests,
  newestModified,
  sizeOf,
} from './tidy.js';

/*
 ** Prints what /tidy measures, as Markdown: one section per store, with the
 ** budgets each record is held to and the evidence for judging it.
 */

const { values } = parseArgs({
  options: {
    memory: { type: 'string' },
    'grace-days': { type: 'string', default: String(BUDGETS.graceDays) },
  },
});
const graceDays = Number(values['grace-days']);
const now = Date.now();
const pulls = loadPullRequests();
const kilobytes = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const out = [];

out.push(
  '# Tidy audit',
  '',
  `Budgets: index ≤ ${BUDGETS.indexLines} lines of ≤ ${BUDGETS.indexLineChars} characters, memory ≤ ${BUDGETS.memoryBytes} bytes, decision ≤ ${BUDGETS.decisionChars} characters, Decisions ≤ ${kilobytes(BUDGETS.decisionsBytes)} without table padding, cache grace ${graceDays} days.`,
);
if (pulls === null) {
  out.push(
    '',
    '**PR states unknown:** no `gh` command ran, so nothing is judged landed.',
  );
}

if (values.memory) {
  const { index, memories } = auditMemory({
    directory: values.memory,
    pulls,
    now,
  });
  const over = (value, budget) => (value > budget ? ` (over ${budget})` : '');
  out.push(
    '',
    '## Memory',
    '',
    `Index: ${index.lines} lines${over(index.lines, BUDGETS.indexLines)}, ${kilobytes(index.bytes)}. Loaded every session.`,
  );
  if (index.longLines.length) {
    out.push(
      `- Index lines over ${BUDGETS.indexLineChars} characters: ${index.longLines.join(', ')}`,
    );
  }
  if (index.missing.length) {
    out.push(`- Indexed but missing: ${index.missing.join(', ')}`);
  }
  if (index.unindexed.length) {
    out.push(`- Not in the index: ${index.unindexed.join(', ')}`);
  }
  out.push(
    '',
    '| File | Type | Size | Age (days) | PRs cited | All landed |',
    '| :-- | :-- | --: | --: | :-- | :-- |',
    ...memories.map(
      (memory) =>
        `| ${memory.file} | ${memory.type ?? '?'} | ${memory.bytes}${memory.bytes > BUDGETS.memoryBytes ? ' ⚠' : ''} | ${memory.ageDays} | ${memory.pulls.map((pull) => `#${pull.number} ${pull.state.toLowerCase()}`).join(', ') || '-'} | ${memory.allLanded ? 'yes' : ''} |`,
    ),
    '',
    `Total: ${memories.length} files, ${kilobytes(memories.reduce((total, memory) => total + memory.bytes, 0))}.`,
  );
}

const specs = auditSpecs();
out.push(
  '',
  '## Specs',
  '',
  'Figma tokens and Decisions are measured without table padding; Size is the whole file.',
  '',
  '| Spec | Size | Figma tokens | Decisions | Count | Over the decision budget |',
  '| :-- | --: | --: | --: | --: | :-- |',
  ...specs.map(
    (spec) =>
      `| ${spec.component} | ${kilobytes(spec.bytes)} | ${kilobytes(spec.figmaTokensBytes)} | ${kilobytes(spec.decisionsBytes)}${spec.decisionsBytes > BUDGETS.decisionsBytes ? ' ⚠' : ''} | ${spec.decisions} | ${spec.longDecisions.join(', ') || '-'} |`,
  ),
);

const branches = loadBranches();
const current = git(['branch', '--show-current']).output;
const caches = listCaches().map((entry) => ({
  entry,
  bytes: sizeOf(entry.path),
  ...classifyCache({
    entry,
    modified: newestModified(entry.path),
    now,
    pulls,
    branches,
    current,
    graceDays,
  }),
}));
const stale = caches.filter((cache) => cache.stale);
out.push(
  '',
  '## Caches',
  '',
  `Stale: ${stale.length} of ${caches.length}, ${kilobytes(stale.reduce((total, cache) => total + cache.bytes, 0))}. Delete only through prune-caches.js.`,
  '',
  '| Path | Size | Stale | Why |',
  '| :-- | --: | :-- | :-- |',
  ...caches.map(
    (cache) =>
      `| ${cache.entry.path} | ${kilobytes(cache.bytes)} | ${cache.stale ? 'yes' : ''} | ${cache.reason} |`,
  ),
);

console.log(out.join('\n'));
