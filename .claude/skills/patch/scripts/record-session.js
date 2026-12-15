import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { project } from '../../_shared/scripts/project.js';
import {
  findSkillStart,
  measureSession,
  readSession,
} from '../../_shared/scripts/session-cost.js';
import { git } from '../../_shared/scripts/verification.js';
import { readJson, readState } from './patch.js';

/*
 ** Claude Code runs this after every Bash call (PostToolUse, from
 ** settings.json). It does nothing until a /patch run ends, when
 ** verify-patch.js passes or park.js parks it. Then it logs what the run cost
 ** and how it went, from the session's transcript and the run's state. A rerun
 ** replaces the entry, so the log ends with the run's last result before it's
 ** committed. Measuring never blocks.
 */

const END = /patch\/scripts\/(?:verify-patch|park)\.js --package (\S+)/;
const DONE = /VERIFY: PASS|PARKED:/;

/**
 * One run, as the log keeps it: what it fixed, how many tries each step
 * took, and what it cost.
 *
 * @param {{ cost: ReturnType<typeof measureSession>, session: string, state: any }} options
 */
export function summarizeRun({ cost, session, state }) {
  const check = state.checks.filter(({ passed }) => passed).at(-1);
  const own = check?.changes.find(({ name }) => name === state.package);
  return {
    package: state.package,
    session,
    startedAt: state.startedAt,
    outcome: state.outcome,
    severity: state.severity,
    alerts: state.alerts.map(({ number }) => number),
    from: own?.removed ?? state.versions.map(({ version }) => version),
    to: own?.added ?? [],
    alsoChanged: (check?.changes.length ?? 1) - 1,
    reviewRequired: (check?.reviewReasons.length ?? 0) > 0,
    checkAttempts: state.checks.length,
    reviewRounds: state.reviews.length,
    reviewVerdicts: state.reviews.map(({ verdict }) => verdict),
    gateAttempts: state.gates.length,
    gateSeconds: state.gates.reduce((sum, { seconds }) => sum + seconds, 0),
    blocked: state.blocked ?? null,
    isInteractive: true,
    ...cost,
  };
}

/** Adds a run, or replaces the one already logged for its session and package. */
export const addRun = (runs, run) => [
  ...runs.filter(
    (earlier) =>
      !(earlier.session === run.session && earlier.package === run.package),
  ),
  run,
];

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const name = END.exec(input.tool_input?.command ?? '')?.[1];
  const output = JSON.stringify(input.tool_response ?? '');
  if (!name || !DONE.test(output) || !input.transcript_path) return;
  process.chdir(input.cwd ?? process.cwd());
  const root = git(['rev-parse', '--show-toplevel']);
  if (root.ok) process.chdir(root.output);

  const entries = readSession(input.transcript_path);
  const start = findSkillStart(entries, 'patch');
  if (!start) return;
  const run = summarizeRun({
    cost: measureSession({ end: new Date().toISOString(), entries, start }),
    session: input.session_id,
    state: readState(name.replace(/^['"]|['"]$/g, '')),
  });
  const file = project.patch.runs;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(
    file,
    `${JSON.stringify(addRun(readJson(file, []), run), null, 2)}\n`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`patch record-session: ${error.message}`);
  }
}
