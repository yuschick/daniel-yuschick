import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The conformance log: one JSON file per record, so pull requests that each
 * add one never conflict. Records are only ever added. The docs dashboard
 * reads them with `readRecords`, and `validateRecord` is the contract.
 */

/** Bump when the shape below changes, so readers can tell old records apart. */
export const SCHEMA_VERSION = 1;

/** Relative to the repository root */
export const LOG_DIRECTORY = 'packages/evals/log';

export const SOURCE_KINDS = /** @type {const} */ (['manual', 'pr', 'eval']);

/**
 * @typedef {object} Source
 * @property {typeof SOURCE_KINDS[number]} kind `manual` from `pnpm score`,
 *   `pr` from /pr, `eval` from an eval ladder run
 * @property {string} branch
 * @property {string} commit The commit scored
 * @property {boolean} isDirty Uncommitted changes were scored too
 */

/**
 * The first gate run of a build is its first draft: what the agent wrote
 * before the gates made it fix anything.
 *
 * @typedef {object} GateRun
 * @property {string} at ISO time
 * @property {boolean} passed
 * @property {string[]} failedGates
 * @property {{ rate: number | null, passed: number, applicable: number, failing: { id: string, violations: number, rules: Record<string, number> }[] } | null} score
 *   The component's conformance at that run, or `null` if scoring failed
 */

/**
 * @typedef {object} ReviewRound
 * @property {'PASS' | 'FAIL'} verdict
 * @property {{ id: string, section: string, rules: string[] }[]} flagged
 *   Ledger rows the reviewer failed or questioned, with the standards their
 *   requirement cites
 */

/**
 * What a skill's run went through on the way to its pull request.
 *
 * @typedef {object} Build
 * @property {string} skill
 * @property {string} component
 * @property {number} [runs] How many times the approver started the skill
 * @property {string | null} [startedAt] When the first run began
 * @property {number} [prompts] Permission prompts the skill's hooks gave
 * @property {number} [denials] Tool calls the skill's hooks denied
 * @property {{ at: string, decision: string, tool: string, reason: string }[]} [hookEvents]
 *   Each prompt and denial, to find the ones worth removing
 * @property {GateRun[]} gateRuns
 * @property {ReviewRound[]} reviewRounds Every round, including any reset
 * @property {number} invalidReports Including any a reset set aside
 * @property {number} [formatRetries] Reports rerun for citation format alone,
 *   which don't count as invalid
 * @property {number} resets
 */

/**
 * One run of a skill on the way to its pull request, measured from Claude
 * Code's transcript when the skill finished (.claude/skills/_shared/scripts/
 * record-usage.js). Costs are list prices, for comparing runs, not a bill.
 *
 * @typedef {object} SkillRun
 * @property {string} skill
 * @property {string} session
 * @property {string} startedAt ISO time the skill was started
 * @property {number} seconds From its start to when it finished
 * @property {number} turns The model's replies, its subagents' included
 * @property {number | null} listCostUSD `null` when a model has no price
 * @property {Record<string, { new: number, cached: number, output: number }>} models
 *   Tokens by model
 */

/**
 * One run of the eval ladder: a golden prompt at one rung of context.
 *
 * @typedef {object} EvalRun
 * @property {string} promptId
 * @property {string} rung Such as `none`, `repo`, `agents`, `skills`
 * @property {number} repeat 1-based
 * @property {string} model
 * @property {{ inputTokens: number, outputTokens: number } | null} usage
 */

/**
 * A Figma capture: the collector's score, named for the timeline.
 *
 * @typedef {import('./design/summarize.js').DesignScore & { name: string }} DesignTarget
 */

export const MEDIA = /** @type {const} */ (['code', 'design']);

/**
 * @typedef {object} ConformanceRecord
 * @property {number} schemaVersion
 * @property {string} createdAt ISO time
 * @property {Source} source
 * @property {import('./ruleset.js').Ruleset} ruleset
 * @property {(import('./score.js').TargetScore | DesignTarget)[]} targets
 *   Code targets and Figma captures, told apart by `medium`
 * @property {Build | null} build
 * @property {EvalRun | null} eval
 * @property {SkillRun[]} [usage] What each skill run behind the PR cost.
 *   Records made before it was measured have none.
 */

/** @param {unknown} value */
const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** @param {unknown} value */
const isRate = (value) =>
  value === null || (typeof value === 'number' && value >= 0 && value <= 1);

/**
 * @param {unknown} record
 * @returns {string[]} Every way it breaks the schema; empty when valid
 */
export function validateRecord(record) {
  if (!isObject(record)) {
    return ['A record must be an object.'];
  }
  const candidate = /** @type {Record<string, any>} */ (record);
  const errors = [];

  if (candidate.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${String(SCHEMA_VERSION)}.`);
  }
  if (
    typeof candidate.createdAt !== 'string' ||
    Number.isNaN(Date.parse(candidate.createdAt))
  ) {
    errors.push('createdAt must be an ISO time.');
  }

  const source = candidate.source;
  if (!isObject(source)) {
    errors.push('source must be an object.');
  } else {
    if (!SOURCE_KINDS.includes(source.kind)) {
      errors.push(`source.kind must be one of ${SOURCE_KINDS.join(', ')}.`);
    }
    for (const field of ['branch', 'commit']) {
      if (typeof source[field] !== 'string' || !source[field]) {
        errors.push(`source.${field} must be a string.`);
      }
    }
    if (typeof source.isDirty !== 'boolean') {
      errors.push('source.isDirty must be a boolean.');
    }
  }

  if (
    !isObject(candidate.ruleset) ||
    typeof candidate.ruleset.hash !== 'string'
  ) {
    errors.push('ruleset.hash must be a string.');
  }

  if (!Array.isArray(candidate.targets) || candidate.targets.length === 0) {
    errors.push('targets must be a non-empty array.');
  } else {
    for (const [index, target] of candidate.targets.entries()) {
      const where = `targets[${String(index)}]`;
      if (!isObject(target) || typeof target.name !== 'string') {
        errors.push(`${where}.name must be a string.`);
        continue;
      }
      if (!MEDIA.includes(target.medium)) {
        errors.push(`${where}.medium must be one of ${MEDIA.join(', ')}.`);
      }
      if (!isObject(target.conformance) || !isRate(target.conformance.rate)) {
        errors.push(`${where}.conformance.rate must be 0–1 or null.`);
      }
      if (
        !isObject(target.escapeHatches) ||
        typeof target.escapeHatches.total !== 'number'
      ) {
        errors.push(`${where}.escapeHatches.total must be a number.`);
      }
      if (
        (target.adoption !== null || target.medium === 'design') &&
        (!isObject(target.adoption) || !isRate(target.adoption.rate))
      ) {
        errors.push(
          `${where}.adoption must have a 0–1 rate (null only for a library).`,
        );
      }
    }
  }

  const build = candidate.build;
  if (build !== null) {
    if (
      !isObject(build) ||
      typeof build.skill !== 'string' ||
      typeof build.component !== 'string' ||
      !Array.isArray(build.gateRuns) ||
      !Array.isArray(build.reviewRounds)
    ) {
      errors.push(
        'build must be null, or name its skill and component and list its gateRuns and reviewRounds.',
      );
    }
  }

  const evalRun = candidate.eval;
  if (evalRun !== null) {
    if (
      !isObject(evalRun) ||
      typeof evalRun.promptId !== 'string' ||
      typeof evalRun.rung !== 'string' ||
      !Number.isInteger(evalRun.repeat) ||
      typeof evalRun.model !== 'string'
    ) {
      errors.push(
        'eval must be null, or have a promptId, rung, integer repeat and model.',
      );
    }
  }
  const usage = candidate.usage;
  if (usage !== undefined) {
    if (!Array.isArray(usage)) {
      errors.push('usage must be a list of skill runs when it is set.');
    } else {
      for (const [index, run] of usage.entries()) {
        if (
          !isObject(run) ||
          typeof run.skill !== 'string' ||
          typeof run.startedAt !== 'string' ||
          typeof run.seconds !== 'number' ||
          typeof run.turns !== 'number' ||
          (run.listCostUSD !== null && typeof run.listCostUSD !== 'number') ||
          !isObject(run.models)
        ) {
          errors.push(
            `usage[${String(index)}] must have a skill, startedAt, seconds, turns, listCostUSD and models.`,
          );
        }
      }
    }
  }

  if ((evalRun !== null) !== (source?.kind === 'eval')) {
    errors.push('eval is set exactly when source.kind is "eval".');
  }

  return errors;
}

/**
 * Sorts by time, then branch, and is safe on every file system.
 *
 * @param {ConformanceRecord} record
 * @returns {string} Such as `2026-12-08T101500Z-feat-conformance-scorer.json`
 */
export function recordFileName(record) {
  const time = `${record.createdAt.slice(0, 19).replaceAll(':', '')}Z`;
  const branch = record.source.branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const suffix =
    record.eval === null
      ? ''
      : `-${record.eval.promptId}-${record.eval.rung}-${String(record.eval.repeat)}`;
  return `${time}-${branch}${suffix}.json`;
}

/**
 * @param {{ root: string, record: ConformanceRecord }} options
 * @returns {Promise<string>} The file written, relative to the root
 */
export async function writeRecord({ root, record }) {
  const errors = validateRecord(record);
  if (errors.length > 0) {
    throw new Error(`Invalid record:\n${errors.join('\n')}`);
  }
  const relativePath = path.posix.join(LOG_DIRECTORY, recordFileName(record));

  await mkdir(path.join(root, LOG_DIRECTORY), { recursive: true });
  await writeFile(
    path.join(root, relativePath),
    `${JSON.stringify(record, null, 2)}\n`,
    { flag: 'wx' },
  );
  return relativePath;
}

/**
 * Every valid record, oldest first, and the files that weren't valid, so a
 * reader can show both rather than drop data quietly.
 *
 * @param {string} directory Absolute
 * @returns {Promise<{ records: ConformanceRecord[], invalid: { file: string, errors: string[] }[] }>}
 */
export async function readRecords(directory) {
  const names = (await readdir(directory)).filter((name) =>
    name.endsWith('.json'),
  );
  /** @type {ConformanceRecord[]} */
  const records = [];
  /** @type {{ file: string, errors: string[] }[]} */
  const invalid = [];

  for (const name of names.sort()) {
    let record;
    try {
      record = JSON.parse(await readFile(path.join(directory, name), 'utf8'));
    } catch (error) {
      invalid.push({
        file: name,
        errors: [/** @type {Error} */ (error).message],
      });
      continue;
    }
    const errors = validateRecord(record);
    if (errors.length > 0) {
      invalid.push({ file: name, errors });
    } else {
      records.push(record);
    }
  }

  records.sort((first, second) =>
    first.createdAt.localeCompare(second.createdAt),
  );
  return { records, invalid };
}
