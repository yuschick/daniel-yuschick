import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  STATE_ROOT,
  branchFor,
  readJson,
  slugFor,
  runGh,
  workerPrompt,
} from './patch.js';
import { buildQueue, describeItem } from './queue.js';

/*
 ** Runs a sweep's bookkeeping, so the orchestrating session decides what to
 ** do next and never what happened.
 **
 ** `--start` lists every open item, writes each worker's prompt, and starts
 ** the sweep's record. `--finish` reads each item's outcome and PR, and prints
 ** `SWEEP: DONE`, which the hook watches for to log the sweep's cost.
 */

const SWEEP_FILE = path.join(STATE_ROOT, 'sweep.json');
if (process.argv.includes('--start')) {
  const { queue } = buildQueue();
  const items = queue.filter(({ isFixable }) => isFixable);
  const startedAt = new Date().toISOString();
  const id = startedAt.slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
  mkdirSync(path.join(STATE_ROOT, 'prompts'), { recursive: true });
  writeFileSync(
    SWEEP_FILE,
    `${JSON.stringify(
      {
        id,
        startedAt,
        branch: `patch/sweep-${id}`,
        items: items.map(({ item, kind }) => ({ item, kind })),
        results: [],
      },
      null,
      2,
    )}\n`,
  );
  console.log(`SWEEP: ${id}`);
  console.log(`BRANCH: patch/sweep-${id}`);
  for (const entry of items) {
    const file = path.join(STATE_ROOT, 'prompts', `${slugFor(entry.item)}.md`);
    writeFileSync(file, `${workerPrompt(entry.item)}\n`);
    console.log(
      `ITEM: ${entry.item} · prompt ${file} · ${describeItem(entry)}`,
    );
  }
  if (items.length === 0) console.log('NOTHING TO PATCH');
  process.exit(0);
}

if (process.argv.includes('--finish')) {
  const sweep = readJson(SWEEP_FILE, null);
  if (!sweep) {
    console.error('No sweep started. Run sweep.js --start first.');
    process.exit(1);
  }
  const results = sweep.items.map(({ item, kind }) => {
    const stateFile = path.join(STATE_ROOT, slugFor(item), 'state.json');
    const state = readJson(stateFile, null);
    const pulls = runGh([
      'pr',
      'list',
      '--head',
      branchFor(item),
      '--state',
      'all',
      '--json',
      'number,url,isDraft,state',
    ]);
    const pull = pulls.ok ? (pulls.json[0] ?? null) : null;
    return {
      item,
      kind,
      outcome: state?.outcome ?? 'not started',
      pr: pull
        ? { number: pull.number, url: pull.url, isDraft: pull.isDraft }
        : null,
      siteUnchanged:
        state?.gates.filter(({ passed }) => passed).at(-1)?.site?.isUnchanged ??
        null,
      question: state?.blocked?.question ?? null,
    };
  });
  writeFileSync(
    SWEEP_FILE,
    `${JSON.stringify({ ...sweep, finishedAt: new Date().toISOString(), results }, null, 2)}\n`,
  );
  for (const result of results) {
    console.log(
      `- ${result.item}: ${result.outcome}${result.pr ? ` · #${result.pr.number}${result.pr.isDraft ? ' (draft)' : ''}` : ' · no PR'}${result.siteUnchanged === true ? ' · site unchanged' : result.siteUnchanged === false ? ' · SITE CHANGED' : ''}${result.question ? `\n  Question: ${result.question}` : ''}`,
    );
  }
  // The worktrees whose PRs are open have nothing left to do
  for (const { item, pr } of results.filter(({ pr }) => pr)) {
    const list = spawnSync('git', ['worktree', 'list', '--porcelain'], {
      encoding: 'utf8',
    }).stdout;
    const tree = list
      .split('\n\n')
      .find((block) => block.includes(`branch refs/heads/${branchFor(item)}`))
      ?.match(/^worktree (.+)$/m)?.[1];
    if (tree && existsSync(tree) && pr) {
      spawnSync('git', ['worktree', 'remove', tree], { encoding: 'utf8' });
    }
  }
  console.log(`SWEEP: DONE ${sweep.id}`);
  process.exit(0);
}

console.error('Usage: sweep.js --start | --finish');
process.exit(1);
