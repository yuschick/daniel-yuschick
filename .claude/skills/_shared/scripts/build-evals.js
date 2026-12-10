import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { CITED_RULE, project } from './project.js';
import { readReviewState } from './verification.js';

/*
 ** What a build goes through on the way to its PR, kept for the conformance
 ** log: each gate run with the component's score at that moment (the first
 ** run is the agent's first draft), and each review round with what it
 ** flagged. /pr folds it into the PR's record. Measuring never blocks the
 ** build: a score that fails is recorded as missing.
 */

export const GATE_RUNS_FILE = 'evals.json';

/**
 * The parts of a score a gate run keeps: the rate, and each failing check.
 *
 * @param {any} record A record `<commands.score> --json` printed
 * @returns {{ rate: number | null, passed: number, applicable: number, failing: { id: string, violations: number, rules: Record<string, number> }[] } | null}
 */
export function condenseScore(record) {
  const conformance = record?.targets?.[0]?.conformance;
  if (!conformance) return null;
  return {
    rate: conformance.rate,
    passed: conformance.passed,
    applicable: conformance.applicable,
    failing: conformance.checks
      .filter((check) => check.violations > 0)
      .map(({ id, violations, rules }) => ({ id, violations, rules })),
  };
}

/**
 * @param {{ directory: string, run?: (command: string) => { status: number | null, output: string } }} options
 * @returns {ReturnType<typeof condenseScore>}
 */
export function scoreDirectory({ directory, run }) {
  const runCommand =
    run ??
    ((command) => {
      const result = spawnSync(command, { shell: true, encoding: 'utf8' });
      return { status: result.status, output: result.stdout };
    });
  const { status, output } = runCommand(
    `${project.commands.score} --json --path ${directory}`,
  );
  if (status !== 0) return null;
  try {
    return condenseScore(JSON.parse(output));
  } catch {
    return null;
  }
}

/** @param {string} cache */
export function readGateRuns(cache) {
  const path = resolve(cache, GATE_RUNS_FILE);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
}

/**
 * @param {{ cache: string, gateRun: { at: string, passed: boolean, failedGates: string[], score: ReturnType<typeof condenseScore> } }} options
 */
export function recordGateRun({ cache, gateRun }) {
  mkdirSync(resolve(cache), { recursive: true });
  writeFileSync(
    resolve(cache, GATE_RUNS_FILE),
    JSON.stringify([...readGateRuns(cache), gateRun], null, 2),
  );
}

/**
 * The build behind a PR, in the shape `@dy/evals` records (record.js: Build).
 * Rounds a reset set aside still count: they happened.
 *
 * @param {{ skill: string, component: string, cache: string }} options
 */
export function summarizeBuild({ skill, component, cache }) {
  const state = readReviewState(cache);
  const ledgerPath = resolve(cache, 'ledger.json');
  /** @type {Map<string, { section: string, requirement: string }>} */
  const ledger = new Map(
    existsSync(ledgerPath)
      ? JSON.parse(readFileSync(ledgerPath, 'utf8')).map((row) => [row.id, row])
      : [],
  );

  return {
    skill,
    component,
    gateRuns: readGateRuns(cache),
    reviewRounds: [...state.history, ...state.rounds]
      .filter(({ verdict }) => verdict === 'PASS' || verdict === 'FAIL')
      .map((round) => ({
        verdict: round.verdict,
        flagged: (round.flagged ?? []).map((id) => {
          const row = ledger.get(id);
          return {
            id,
            section: row?.section ?? 'unknown',
            rules: [...new Set(row?.requirement.match(CITED_RULE) ?? [])],
          };
        }),
      })),
    // A reset keeps invalid and retried reports in history, so count those too.
    invalidReports:
      state.invalid.length +
      state.history.filter(({ verdict }) => verdict === 'INVALID').length,
    formatRetries:
      state.retried.length +
      state.history.filter(({ verdict }) => verdict === 'RETRIED').length,
    resets: state.resets,
  };
}
