#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { collectorCode } from './design/collect.js';
import { SCHEMA_VERSION, SOURCE_KINDS, writeRecord } from './record.js';
import { renderRecord } from './render.js';
import { findReusable } from './reuse.js';
import { describeRuleset } from './ruleset.js';
import { scoreTarget } from './score.js';
import { findTarget, TARGETS, targetForPath } from './targets.js';

const USAGE = `Usage: pnpm score [options]

Scores app and library code against the rules ESLint and Stylelint check,
counts its escape hatches and measures its adoption of @dy/react.

  --target <name>      Score one target (${TARGETS.map((target) => target.name).join(', ')}); repeatable.
                       Default: all of them
  --path <path>        Score only this folder or file, relative to the root;
                       repeatable. Its workspace is the target
  --log                Add the record to packages/evals/log and print its path
  --json               Print the record as JSON instead of the report
  --source <kind>      ${SOURCE_KINDS.join(', ')} (default: manual)
  --branch <name>      Default: the current branch
  --build-file <file>  JSON of the skill run behind it (see record.js: Build)
  --usage-file <file>  JSON list of what each skill run cost (record.js: SkillRun)
  --eval-file <file>   JSON of the eval run behind it (see record.js: EvalRun)
  --reuse <file>       An earlier record: copy its score of each workspace
                       unchanged since its commit, under the same rules,
                       instead of linting it again
  --design <file>      Add a Figma score the collector returned; repeatable.
                       Scores no code unless --target or --path asks for it
  --design-name <name> Names the --design target (default: its frames' names)
  --help               Show this message

Design: pnpm score --figma-collector --node <id> [--node <id>]
  Prints the code to run in Figma (figma-console's figma_execute, or Figma
  MCP's use_figma). It returns the score to save for --design.

  --pattern-section <regex>  Top-level sections holding app patterns rather
                             than system components (default: ^Patterns)`;

const root = path.resolve(import.meta.dirname, '../../..');

/** @param {string[]} gitArguments */
function git(gitArguments) {
  const result = spawnSync('git', gitArguments, {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(`git ${gitArguments.join(' ')} failed: ${result.stderr}`);
  }
  return result.stdout.trim();
}

/**
 * Whether a workspace is the same now as at an earlier commit, untracked files
 * included. A commit this clone doesn't have counts as changed.
 *
 * @param {string} commit
 * @param {string} workspace
 */
function isWorkspaceUnchanged(commit, workspace) {
  const diff = spawnSync('git', ['diff', '--quiet', commit, '--', workspace], {
    cwd: root,
  });
  if (diff.status !== 0) {
    return false;
  }
  const untracked = spawnSync(
    'git',
    ['ls-files', '--others', '--exclude-standard', '--', workspace],
    { cwd: root, encoding: 'utf8' },
  );
  return untracked.status === 0 && untracked.stdout.trim() === '';
}

/** @param {string | undefined} file */
async function readJson(file) {
  return file ? JSON.parse(await readFile(path.resolve(file), 'utf8')) : null;
}

/**
 * @param {string[]} commandLine
 */
function readOptions(commandLine) {
  const { values } = parseArgs({
    args: commandLine,
    options: {
      target: { type: 'string', multiple: true, default: [] },
      path: { type: 'string', multiple: true, default: [] },
      log: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      source: { type: 'string', default: 'manual' },
      branch: { type: 'string' },
      'build-file': { type: 'string' },
      'usage-file': { type: 'string' },
      'eval-file': { type: 'string' },
      reuse: { type: 'string' },
      design: { type: 'string', multiple: true, default: [] },
      'design-name': { type: 'string' },
      'figma-collector': { type: 'boolean', default: false },
      node: { type: 'string', multiple: true, default: [] },
      'pattern-section': { type: 'string', default: '^Patterns' },
      help: { type: 'boolean', default: false },
    },
  });
  if (!SOURCE_KINDS.includes(/** @type {any} */ (values.source))) {
    throw new Error(`--source must be one of ${SOURCE_KINDS.join(', ')}.`);
  }
  return values;
}

/**
 * Each target with the paths that narrow it, if any. With nothing asked
 * for, every target, unless the record is a design capture.
 *
 * @param {{ targetNames: string[], paths: string[], isDesignOnly: boolean }} options
 */
function planTargets({ targetNames, paths, isDesignOnly }) {
  /** @type {Map<string, { target: import('./targets.js').Target, paths: string[] }>} */
  const plan = new Map();

  for (const name of targetNames) {
    plan.set(name, { target: findTarget(name), paths: [] });
  }
  for (const scopedPath of paths) {
    const target = targetForPath(scopedPath);
    const entry = plan.get(target.name) ?? { target, paths: [] };
    entry.paths.push(scopedPath);
    plan.set(target.name, entry);
  }
  if (plan.size === 0 && !isDesignOnly) {
    for (const target of TARGETS) {
      plan.set(target.name, { target, paths: [] });
    }
  }
  return [...plan.values()];
}

async function main() {
  /** @type {ReturnType<typeof readOptions>} */
  let options;
  try {
    options = readOptions(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(
      `${/** @type {Error} */ (error).message}\n\n${USAGE}\n`,
    );
    process.exitCode = 2;
    return;
  }
  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }
  if (options['figma-collector']) {
    if (options.node.length === 0) {
      throw new Error('--figma-collector needs at least one --node <id>.');
    }
    process.stdout.write(
      `${collectorCode({ nodeIds: options.node, patternSection: options['pattern-section'] })}\n`,
    );
    return;
  }

  const isNarrowed =
    options.target.length > 0 ||
    options.path.length > 0 ||
    options.design.length > 0;
  const reused =
    options.reuse && !isNarrowed
      ? findReusable({
          previous: await readJson(options.reuse),
          ruleset: await describeRuleset({
            root,
            workspaces: TARGETS.map((target) => target.workspace),
          }),
          isUnchanged: isWorkspaceUnchanged,
        })
      : [];
  const reusedNames = new Set(reused.map((target) => target.name));
  const plan = planTargets({
    targetNames: options.target,
    paths: options.path,
    isDesignOnly: options.design.length > 0,
  });
  const workspaces = plan.map(({ target }) => target.workspace);
  /** @type {import('./record.js').ConformanceRecord['targets']} */
  const targets = [];
  for (const { target, paths } of plan) {
    if (reusedNames.has(target.name)) {
      targets.push(
        /** @type {any} */ (
          reused.find((previous) => previous.name === target.name)
        ),
      );
      process.stderr.write(`REUSED: ${target.name} from ${options.reuse}\n`);
    } else {
      targets.push(await scoreTarget({ root, target, paths }));
    }
  }
  for (const file of options.design) {
    /** @type {import('./design/summarize.js').DesignScore} */
    const design = await readJson(file);
    if (design?.medium !== 'design') {
      throw new Error(`${file} isn't a design score from the collector.`);
    }
    targets.push({
      ...design,
      name:
        options['design-name'] ??
        design.roots.map((frame) => frame.name).join(' + '),
    });
  }

  /** @type {import('./record.js').ConformanceRecord} */
  const record = {
    schemaVersion: SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    source: {
      kind: /** @type {import('./record.js').Source['kind']} */ (
        options.source
      ),
      branch: options.branch ?? (git(['branch', '--show-current']) || 'HEAD'),
      commit: git(['rev-parse', 'HEAD']),
      isDirty:
        workspaces.length > 0 &&
        git([
          'status',
          '--porcelain',
          '--',
          ...(options.path.length > 0 ? options.path : workspaces),
        ]) !== '',
    },
    ruleset: await describeRuleset({ root, workspaces }),
    targets,
    build: await readJson(options['build-file']),
    eval: await readJson(options['eval-file']),
  };
  const usage = await readJson(options['usage-file']);
  if (usage !== null) {
    record.usage = usage;
  }

  if (options.log) {
    const file = await writeRecord({ root, record });
    process.stderr.write(`LOGGED: ${file}\n`);
  }
  process.stdout.write(
    options.json
      ? `${JSON.stringify(record, null, 2)}\n`
      : renderRecord(record),
  );
}

try {
  await main();
} catch (error) {
  process.stderr.write(`dy-score: ${/** @type {Error} */ (error).message}\n`);
  process.exitCode = 1;
}
