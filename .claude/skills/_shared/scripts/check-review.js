import { appendFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { project } from './project.js';
import { parseSpec } from './spec.js';
import {
  componentHome,
  componentPaths,
  git,
  isReportRecorded,
  latestReport,
  MAX_FORMAT_RETRIES,
  MAX_INVALID_REPORTS,
  MAX_REVIEW_ROUNDS,
  readReviewState,
  resetReviewRounds,
  REVIEW_HOOK_ERROR,
  treeHash,
  writeReviewState,
} from './verification.js';

const VERDICT_ROW =
  /^\|\s*([A-Z]+\d+)\s*\|\s*(PASS|FAIL|QUESTION|N\/A)\s*\|(.*)\|\s*$/gm;
const FINDING = /^- (F\d+) \[(FAIL|QUESTION)\]/gm;
// A route's folder can be wrapped, as in `[slug]`, `[[...slug]]` or `(hub)`. Only
// a whole folder can, so a citation in brackets of its own still reads as one.
const CITATION =
  /((?:(?:[\w.-]+|\[{1,2}[\w.-]+\]{1,2}|\([\w.-]+\))?\/)*[\w.-]+\.\w+):(\d+)/g;
const ABSENT = /^absent:\s*`?(.+?)`?\s+in\s+(.+)$/;
const NOT_APPLICABLE = /^n\/a:\s*\S/;
const STANDARDS_ROW = /^STD\d+$/;
// A page review's visual rows compare screenshots, so a tile is their evidence.
const VISUAL_ROW = /^V\d+$/;
// A "Done when" row can be visual too, such as matching the frames, so it may
// cite tiles in place of a `file:line`.
const DONE_WHEN_ROW = /^DW\d+$/;
const TILE = /\b(?:page|figma)-\d+-\d+\.png\b/g;

/** @param {string} report */
export function parseReport(report) {
  const rows = new Map();
  for (const [, id, verdict, evidence] of report.matchAll(VERDICT_ROW)) {
    rows.set(id, { verdict, evidence: evidence.trim() });
  }
  return {
    rows,
    findings: [...report.matchAll(FINDING)].map(([, id, verdict]) => ({
      id,
      verdict,
    })),
    reviewed: report.match(/^REVIEWED: (\S+)/m)?.[1] ?? null,
    verdict: report.match(/^VERDICT: (PASS|FAIL)\s*$/m)?.[1] ?? null,
  };
}

/**
 * A reviewer often names a file it already cited in full, or a shared file,
 * by its name alone. That name stands for the file only when exactly one file
 * under the review's root has it; otherwise the citation must give the path.
 *
 * @param {{ name: string, files: string[] }} options Paths relative to the repo.
 * @returns {string | null}
 */
export function resolveBareName({ name, files }) {
  if (name.includes('/')) return null;
  const matches = files.filter((file) => basename(file) === name);
  return matches.length === 1 ? matches[0] : null;
}

// The errors that only say how evidence was cited: a missing or wrong
// pointer, not a false claim. A report with no others gets one free rerun.
const FORMAT_ERROR =
  /needs evidence|needs a reason|which doesn't exist|past the end of the file|wasn't captured/;

/**
 * Whether a report failed only on citation format.
 *
 * @param {string[]} errors
 * @returns {boolean}
 */
export function isFormatOnly(errors) {
  return errors.length > 0 && errors.every((error) => FORMAT_ERROR.test(error));
}

const flaggedIds = ({ rows }) =>
  [...rows]
    .filter(([, { verdict }]) => verdict === 'FAIL' || verdict === 'QUESTION')
    .map(([id]) => id);

/**
 * A reviewer's evidence is checked against the code, so a citation has to point
 * at a real line and a claim that something is missing has to be true.
 *
 * A visual row cites the tiles it compared, which must exist, and may cite
 * the code behind a mismatch too. A "Done when" row that cites tiles is
 * checked the same way.
 *
 * @param {{ id: string, row: { verdict: string, evidence: string }, readSource: (file: string) => string | null, hasTile?: (file: string) => boolean }} options
 * @returns {string[]}
 */
export function checkEvidence({ id, row, readSource, hasTile = () => false }) {
  const { verdict, evidence } = row;
  const tiles = evidence.match(TILE) ?? [];
  if (
    VISUAL_ROW.test(id) ||
    (DONE_WHEN_ROW.test(id) && verdict !== 'N/A' && tiles.length > 0)
  ) {
    if (tiles.length === 0) {
      return [
        `${id} needs evidence: the tiles it compared, such as page-1440-2.png and figma-1440-2.png.`,
      ];
    }
    const missing = tiles
      .filter((tile) => !hasTile(tile))
      .map((tile) => `${id} cites ${tile}, which wasn't captured.`);
    if (missing.length > 0) return missing;
    return checkCitations({
      id,
      citations: [...evidence.replaceAll(TILE, '').matchAll(CITATION)],
      readSource,
    });
  }
  if (verdict === 'N/A') {
    if (!STANDARDS_ROW.test(id)) {
      return [`${id} is a spec requirement, so it can't be N/A.`];
    }
    return NOT_APPLICABLE.test(evidence)
      ? []
      : [`${id} needs a reason: "n/a: <why>".`];
  }

  const absent = evidence.match(ABSENT);
  if (absent) {
    const [, term, files] = absent;
    return files.split(/,\s*|\s+and\s+/).flatMap((file) => {
      const source = readSource(file.trim());
      if (source === null)
        return [`${id} searched ${file}, which doesn't exist.`];
      return source.includes(term)
        ? [`${id} says ${term} is absent from ${file}, but it's there.`]
        : [];
    });
  }

  const citations = [...evidence.matchAll(CITATION)];
  if (citations.length === 0) {
    return [
      `${id} needs evidence: a file:line, or "absent: <term> in <file>".`,
    ];
  }
  return checkCitations({ id, citations, readSource });
}

/**
 * Each `file:line` must name a real line.
 *
 * @param {{ id: string, citations: RegExpMatchArray[], readSource: (file: string) => string | null }} options
 * @returns {string[]}
 */
function checkCitations({ id, citations, readSource }) {
  return citations.flatMap(([citation, file, line]) => {
    const source = readSource(file);
    if (source === null) {
      return [
        file.includes('/')
          ? `${id} cites ${file}, which doesn't exist.`
          : `${id} cites ${file}, which doesn't exist or names more than one file: cite its path.`,
      ];
    }
    return Number(line) >= 1 && Number(line) <= source.split('\n').length
      ? []
      : [`${id} cites ${citation}, past the end of the file.`];
  });
}

/**
 * Invalid reports don't count as a round, because they prove nothing either way.
 *
 * @param {{ report: ReturnType<typeof parseReport>, ledgerIds: string[], hash: string, readSource: (file: string) => string | null, hasTile?: (file: string) => boolean }} options
 * @returns {string[]}
 */
export function checkReport({ report, ledgerIds, hash, readSource, hasTile }) {
  const errors = [];
  if (report.reviewed !== hash) {
    errors.push(
      `The report reviewed ${report.reviewed}, but the code is ${hash}.`,
    );
  }
  for (const id of ledgerIds) {
    if (!report.rows.has(id)) errors.push(`Ledger row ${id} has no verdict.`);
  }
  for (const [id, row] of report.rows) {
    if (!ledgerIds.includes(id)) errors.push(`${id} isn't in the ledger.`);
    errors.push(...checkEvidence({ id, row, readSource, hasTile }));
  }
  const isFlagged = flaggedIds(report).length > 0 || report.findings.length > 0;
  if (report.verdict === null) errors.push('The report has no VERDICT line.');
  if (report.verdict === 'PASS' && isFlagged) {
    errors.push('The verdict is PASS, but the report has flags.');
  }
  if (report.verdict === 'FAIL' && !isFlagged) {
    errors.push('The verdict is FAIL, but the report has no flags.');
  }
  return errors;
}

/**
 * Records a report once, however many times it's checked. The author never
 * passes in a count, so it can't lose track of a round.
 *
 * @param {{ state: ReturnType<typeof readReviewState>, file: string, verdict: 'PASS' | 'FAIL' | 'INVALID' | 'RETRIED', hash: string, flagged?: string[] }} options
 * @returns {ReturnType<typeof readReviewState>}
 */
export function recordReview({ state, file, verdict, hash, flagged = [] }) {
  if (isReportRecorded(state, file)) return state;
  if (verdict === 'INVALID') {
    return { ...state, invalid: [...state.invalid, file] };
  }
  if (verdict === 'RETRIED') {
    return { ...state, retried: [...(state.retried ?? []), file] };
  }
  return {
    ...state,
    rounds: [...state.rounds, { file, verdict, treeHash: hash, flagged }],
  };
}

/**
 * @param {{ flagged: string[], rounds: { file: string, flagged: string[] }[], file: string }} options
 * @returns {string[]} Ledger rows flagged again after an earlier round's fix.
 */
export function findRepeats({ flagged, rounds, file }) {
  const earlier = new Set(
    rounds
      .filter((round) => round.file !== file)
      .flatMap((round) => round.flagged),
  );
  return flagged.filter((id) => earlier.has(id));
}

/**
 * What a retry's reviewer is told. The errors only say how evidence was cited,
 * so it stays cold about what the rejected report found.
 *
 * @param {string[]} errors
 * @returns {string}
 */
export function buildRetryNote(errors) {
  return [
    "\n\nAn earlier report was rejected for how it cited its evidence. Cite whole paths that exist, so these errors don't happen again:\n",
    ...errors.map((error) => `- ${error}`),
    '',
  ].join('\n');
}

/**
 * Validates and records the newest report. The reviewer's hook runs this as soon
 * as it saves a report, so the author can't change the code first and turn a
 * failed round into a stale report. Rechecking changes nothing already recorded.
 *
 * @param {string} component
 * @returns {{ result: 'MISSING' | 'INVALID' | 'PASS' | 'FAIL', errors: string[], lines: string[] }}
 */
export function processLatestReport(component, skill = 'implement') {
  const { cache, spec, kind } = componentPaths(component, skill);
  const state = readReviewState(cache);
  const file = latestReport(cache);
  if (file === null) {
    const hookError = resolve(cache, REVIEW_HOOK_ERROR);
    const cause = existsSync(hookError)
      ? readFileSync(hookError, 'utf8')
      : "The reviewer's hook didn't run.";
    return {
      result: 'MISSING',
      errors: [
        `The reviewer's report wasn't saved. ${cause} Stop and tell ${project.approver}. Never write a report yourself.`,
      ],
      lines: [],
    };
  }

  // A reviewer may cite a file relative to the component's folder, or a
  // page's to the app.
  const root =
    kind === 'page'
      ? resolve(project.pages.app)
      : resolve(
          componentHome(component).root,
          parseSpec(readFileSync(resolve(spec), 'utf8')).meta.component,
        );
  let rootFiles;
  const readSource = (path) => {
    const isFile = (candidate) =>
      existsSync(candidate) && statSync(candidate).isFile();
    let found = [resolve(path), resolve(root, path)].find(isFile);
    if (!found && !path.includes('/')) {
      rootFiles ??= git([
        'ls-files',
        '--cached',
        '--others',
        '--exclude-standard',
        '--',
        root,
      ]).output.split('\n');
      const match = resolveBareName({ name: path, files: rootFiles });
      found = match && isFile(resolve(match)) ? resolve(match) : undefined;
    }
    return found ? readFileSync(found, 'utf8') : null;
  };
  const hasTile = (tile) => existsSync(resolve(cache, 'visual', tile));
  const ledger = JSON.parse(
    readFileSync(resolve(cache, 'ledger.json'), 'utf8'),
  );
  const report = parseReport(readFileSync(resolve(cache, file), 'utf8'));
  const hash = treeHash();
  const errors = checkReport({
    report,
    ledgerIds: ledger.map(({ id }) => id),
    hash,
    readSource,
    hasTile,
  });

  if (errors.length > 0) {
    const isRetry =
      isFormatOnly(errors) &&
      (state.retried?.length ?? 0) < MAX_FORMAT_RETRIES &&
      !isReportRecorded(state, file);
    const updated = recordReview({
      state,
      file,
      verdict: isRetry ? 'RETRIED' : 'INVALID',
      hash,
    });
    writeReviewState(cache, updated);
    if (updated.retried?.includes(file)) {
      // The hook allows only this file's words, so the errors go in it
      if (isRetry) {
        appendFileSync(
          resolve(cache, 'reviewer-prompt.txt'),
          buildRetryNote(errors),
        );
      }
      return {
        result: 'INVALID',
        errors,
        lines: [
          `RETRY: only the citation format failed, so this report doesn't count toward the invalid limit. These errors were added to reviewer-prompt.txt, so start a new reviewer with its contents.`,
        ],
      };
    }
    return {
      result: 'INVALID',
      errors,
      lines:
        updated.invalid.length >= MAX_INVALID_REPORTS
          ? [
              `STOP: ${updated.invalid.length} invalid reports. Show ${project.approver}.`,
            ]
          : [],
    };
  }

  const flagged = flaggedIds(report);
  const updated = recordReview({
    state,
    file,
    verdict: report.verdict,
    hash,
    flagged,
  });
  writeReviewState(cache, updated);

  const repeats = findRepeats({ flagged, rounds: updated.rounds, file });
  const failures = updated.rounds.filter(
    ({ verdict }) => verdict === 'FAIL',
  ).length;
  return {
    result: report.verdict,
    errors: [],
    lines: [
      ...[...report.rows]
        .filter(([id]) => flagged.includes(id))
        .map(([id, row]) => `${row.verdict}: ${id} ${row.evidence}`),
      ...(repeats.length > 0 ? [`REPEAT: ${repeats.join(', ')}`] : []),
      `ROUND: ${failures} of ${MAX_REVIEW_ROUNDS} used.`,
      ...(report.verdict !== 'PASS' && failures >= MAX_REVIEW_ROUNDS
        ? [
            `STOP: ${MAX_REVIEW_ROUNDS} rounds failed. Show ${project.approver}. No PR, and no more reviews unless they reset them.`,
          ]
        : []),
    ],
  };
}

/**
 * A reviewer can finish by handing its report back through a tool, which leaves
 * no final text message, so the transcript is the fallback.
 *
 * @param {string} transcript JSONL, as Claude Code writes it.
 * @param {string} [marker] Text that only a report has.
 * @returns {string | null} The reviewer's last report, or null if it has none.
 */
export function readReportFromTranscript(transcript, marker = 'VERDICT:') {
  for (const line of transcript.trim().split('\n').reverse()) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type !== 'assistant') continue;
    for (const part of entry.message?.content ?? []) {
      const text =
        part.type === 'text'
          ? part.text
          : part.type === 'tool_use' && part.name === 'SubagentHandback'
            ? part.input?.message
            : null;
      if (typeof text === 'string' && text.includes(marker)) return text;
    }
  }
  return null;
}

/**
 * The reviewer's own transcript comes first, because with `SubagentHandback` the
 * last message is at most closing text, not the report. `transcript_path` is
 * never read: it's the author's session, which must not be able to write a report.
 *
 * @param {{ agent_transcript_path?: string, last_assistant_message?: string }} input
 * @param {string} [marker] Text that only a report has.
 * @returns {string | null}
 */
export function readReport(input, marker) {
  const path = input.agent_transcript_path;
  const report =
    path && existsSync(path)
      ? readReportFromTranscript(readFileSync(path, 'utf8'), marker)
      : null;
  return report ?? input.last_assistant_message ?? null;
}
export function main({ skill = 'implement' } = {}) {
  const { values } = parseArgs({
    options: {
      component: { type: 'string' },
      reset: { type: 'boolean', default: false },
    },
  });
  if (!values.component) {
    throw new Error('Usage: check-review.js --component <name> [--reset]');
  }

  // The hooks ask the approver before this runs: more rounds are only theirs to give.
  if (values.reset) {
    resetReviewRounds(componentPaths(values.component, skill).cache);
    console.log('Review rounds reset.');
    return;
  }

  const { result, errors, lines } = processLatestReport(
    values.component,
    skill,
  );
  for (const error of errors) console.error(`ERROR: ${error}`);
  for (const line of lines) console.log(line);
  console.log(`RESULT: ${result}`);
  if (result === 'FAIL') process.exitCode = 2;
  else if (result !== 'PASS') process.exitCode = 1;
}
