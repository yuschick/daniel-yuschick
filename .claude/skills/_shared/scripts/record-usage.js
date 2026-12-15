import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { handoffDirectory } from './handoff.js';
import {
  findSkillStart,
  mainTranscript,
  measureSession,
  readSession,
} from './session-cost.js';
import { git } from './verification.js';

/*
 ** Claude Code runs this after every Bash call (PostToolUse, from
 ** settings.json). When a skill finishes, by handing its branch off or, for
 ** /review, recording its result, it measures the run from the session's
 ** transcript and its subagents': time, turns, tokens and list cost. The run
 ** goes in the branch's cache, and /pr adds every run there to the PR's
 ** conformance record. A rerun in the same session replaces its entry, and
 ** measuring never blocks.
 */

export const USAGE_FILE = 'usage.json';

// /patch and /refresh measure their own runs, item by item and article by
// article, into their own logs.
const SELF_MEASURED = new Set(['patch', 'refresh']);

const HANDOFF = /\.claude\/skills\/([a-z-]+)\/scripts\/write-handoff\.js/;
const REVIEW = /\.claude\/skills\/review\/scripts\/check-review\.js/;

/**
 * The skill a finished command ends, or null when it ends none: a handoff
 * that was written, or a review whose result was recorded.
 *
 * @param {{ command: string, output: string }} options
 * @returns {string | null}
 */
export function findFinishedSkill({ command, output }) {
  const skill = HANDOFF.exec(command)?.[1];
  if (skill) {
    const isWritten = output.includes('handoff.json') && !/ERROR:/.test(output);
    return isWritten && !SELF_MEASURED.has(skill) ? skill : null;
  }
  return REVIEW.test(command) && /RESULT: /.test(output) ? 'review' : null;
}

/**
 * @typedef {ReturnType<typeof measureSession> & { skill: string, session: string, startedAt: string }} SkillRun
 */

/**
 * Adds a run, replacing the same skill's run from the same session, so the
 * list keeps a session's last measurement. Oldest first.
 *
 * @param {SkillRun[]} runs
 * @param {SkillRun} run
 * @returns {SkillRun[]}
 */
export function addRun(runs, run) {
  return [
    ...runs.filter(
      ({ session, skill }) => session !== run.session || skill !== run.skill,
    ),
    run,
  ].sort((first, second) => first.startedAt.localeCompare(second.startedAt));
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const skill = findFinishedSkill({
    command: input.tool_input?.command ?? '',
    output: JSON.stringify(input.tool_response ?? ''),
  });
  if (!skill || !input.transcript_path) return;
  process.chdir(input.cwd ?? process.cwd());
  const root = git(['rev-parse', '--show-toplevel']);
  if (root.ok) process.chdir(root.output);
  const branch = git(['branch', '--show-current']).output;
  if (!branch) return;

  const entries = readSession(mainTranscript(input.transcript_path));
  const startedAt = findSkillStart(entries, skill);
  if (!startedAt) return;
  const run = {
    skill,
    session: input.session_id,
    startedAt,
    ...measureSession({
      end: new Date().toISOString(),
      entries,
      start: startedAt,
    }),
  };

  const directory = resolve(handoffDirectory(branch));
  const file = resolve(directory, USAGE_FILE);
  const runs = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  mkdirSync(directory, { recursive: true });
  writeFileSync(file, `${JSON.stringify(addRun(runs, run), null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`record-usage: ${error.message}`);
  }
}
