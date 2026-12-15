import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import {
  findSkillStart,
  mainTranscript,
  measureSession,
  readAgents,
  readMainEntries,
  readSession,
} from '../../_shared/scripts/session-cost.js';
import { git } from '../../_shared/scripts/verification.js';
import {
  STATE_ROOT,
  readJson,
  readState,
  reviewReasons,
  runFile,
} from './patch.js';

/*
 ** Claude Code runs this after every Bash call (PostToolUse, from
 ** settings.json). It acts only when a /patch run ends, and never blocks.
 **
 ** `record-run.js` → the item's run file: how it went, and what it cost. In a
 ** sweep, the cost is that of the subagents whose prompts name the item (its
 ** worker and its reviewers); in a single run, the session since `/patch`.
 ** `sweep.js --finish` → the sweep's file: every item's outcome, the whole
 ** sweep's cost, and the share the orchestrating session took itself.
 */

const ITEM = /patch\/scripts\/record-run\.js (?:--package (\S+)|--alert (\d+))/;
const SWEEP = /patch\/scripts\/sweep\.js --finish/;

const itemLine = (item) =>
  new RegExp(`^Item: ${item.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}$`, 'm');

/**
 * One item's run, as the log keeps it: what it fixed, how many tries each
 * step took, whether the site changed, and what it cost.
 *
 * @param {{ cost: ReturnType<typeof measureSession>, mode: 'single' | 'sweep', session: string, sweep: string | null, state: any }} options
 */
export function summarizeRun({ cost, mode, session, state, sweep }) {
  const check = state.checks.filter(({ passed }) => passed).at(-1);
  const own = check?.changes.find(({ name }) => name === state.item);
  const site = state.gates.filter(({ passed }) => passed).at(-1)?.site ?? null;
  const reasons = reviewReasons(state);
  return {
    item: state.item,
    kind: state.kind,
    mode,
    sweep,
    session,
    startedAt: state.startedAt,
    outcome: state.outcome,
    severity: state.severity,
    alerts:
      state.kind === 'code'
        ? [state.alert.number]
        : state.alerts.map(({ number }) => number),
    ...(state.kind === 'code'
      ? { rule: state.alert.rule, path: state.alert.path }
      : {
          from: own?.removed ?? state.versions.map(({ version }) => version),
          to: own?.added ?? [],
          alsoChanged: Math.max((check?.changes.length ?? 1) - 1, 0),
        }),
    siteUnchanged: site ? site.isUnchanged : null,
    siteChanges: site
      ? { pages: site.pages.length, css: site.assets.css, js: site.assets.js }
      : null,
    reviewRequired: reasons.length > 0,
    reviewReasons: reasons,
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

/** Measures entries from their first timestamp to now. */
function measureEntries(entries, end) {
  const start = entries
    .map(({ timestamp }) => timestamp)
    .filter(Boolean)
    .sort()[0];
  return start ? measureSession({ end, entries, start }) : null;
}

function writeJson(file, value) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function recordItem(input, item, end) {
  const state = readState(item);
  const transcript = mainTranscript(input.transcript_path);
  const own = readAgents(transcript).filter(({ prompt }) =>
    itemLine(item).test(prompt),
  );
  const sweep = readJson(path.join(STATE_ROOT, 'sweep.json'), null);
  const isSweep = Boolean(input.agent_id) && own.length > 0;
  let cost;
  if (isSweep) {
    cost = measureEntries(
      own.flatMap(({ entries }) => entries),
      end,
    );
    // Wall time runs from triage, so time waiting for the gates counts too
    cost.seconds = Math.round(
      (Date.parse(end) - Date.parse(state.startedAt)) / 1000,
    );
  } else {
    const entries = readSession(transcript);
    const start = findSkillStart(entries, 'patch');
    if (!start) return;
    cost = measureSession({ end, entries, start });
  }
  writeJson(
    runFile(state),
    summarizeRun({
      cost,
      mode: isSweep ? 'sweep' : 'single',
      session: input.session_id,
      state,
      sweep: isSweep ? (sweep?.id ?? null) : null,
    }),
  );
}

function recordSweep(input, end) {
  const sweep = readJson(path.join(STATE_ROOT, 'sweep.json'), null);
  if (!sweep) return;
  const transcript = mainTranscript(input.transcript_path);
  const entries = readSession(transcript);
  const start = findSkillStart(entries, 'patch') ?? sweep.startedAt;
  const total = measureSession({ end, entries, start });
  const orchestrator = measureSession({
    end,
    entries: readMainEntries(transcript),
    start,
  });
  writeJson(runFile({ startedAt: sweep.startedAt, item: 'sweep' }), {
    item: 'sweep',
    kind: 'sweep',
    sweep: sweep.id,
    session: input.session_id,
    startedAt: sweep.startedAt,
    items: sweep.items,
    outcomes: sweep.results,
    orchestrator: {
      turns: orchestrator.turns,
      listCostUSD: orchestrator.listCostUSD,
      models: orchestrator.models,
    },
    isInteractive: true,
    ...total,
  });
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const command = input.tool_input?.command ?? '';
  const output = JSON.stringify(input.tool_response ?? '');
  if (!input.transcript_path) return;
  const itemMatch = ITEM.exec(command);
  const isItem = itemMatch && /RECORD: /.test(output);
  const isSweep = SWEEP.test(command) && /SWEEP: DONE/.test(output);
  if (!isItem && !isSweep) return;

  process.chdir(input.cwd ?? process.cwd());
  const root = git(['rev-parse', '--show-toplevel']);
  if (root.ok) process.chdir(root.output);
  const end = new Date().toISOString();
  if (isItem) {
    recordItem(input, itemMatch[1] ?? `alert-${itemMatch[2]}`, end);
  } else {
    recordSweep(input, end);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`patch record-session: ${error.message}`);
  }
}
