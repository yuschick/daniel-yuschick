import { CHECKS, checkFor, fileKinds } from './checks.js';

/** @typedef {import('./checks.js').Tool} Tool */

/**
 * @typedef {object} Violation
 * @property {Tool} tool
 * @property {string | null} rule
 * @property {string} message
 * @property {string} file Relative to the repository root
 * @property {number} line
 */

/**
 * @typedef {object} CheckResult
 * @property {string} id
 * @property {string} title
 * @property {boolean} applies
 * @property {number} violations
 * @property {Record<string, number>} rules Tool rule to violation count
 * @property {Record<string, number>} files File to violation count
 */

/**
 * @typedef {object} ConformanceSummary
 * @property {number | null} rate Checks passed over checks that apply, 0–1,
 *   or `null` when none apply
 * @property {number} passed
 * @property {number} applicable
 * @property {number} violations
 * @property {CheckResult[]} checks Every check, in `CHECKS` order
 */

/**
 * Rules met over rules applicable: each check passes with no violations,
 * however many rules or files it covers. Raw counts are kept so other rates
 * can be derived later.
 *
 * @param {{ files: string[], violations: Violation[] }} input
 * @returns {ConformanceSummary}
 */
export function summarizeConformance({ files, violations }) {
  const kinds = new Set(files.flatMap((file) => fileKinds(file)));

  /** @type {Map<string, CheckResult>} */
  const results = new Map(
    CHECKS.map((check) => [
      check.id,
      {
        id: check.id,
        title: check.title,
        applies: check.appliesTo.some((kind) => kinds.has(kind)),
        violations: 0,
        rules: {},
        files: {},
      },
    ]),
  );

  for (const violation of violations) {
    const result = /** @type {CheckResult} */ (
      results.get(checkFor(violation))
    );
    const rule = violation.rule ?? '(no rule)';

    // A violation always applies, whatever the file kinds suggested
    result.applies = true;
    result.violations += 1;
    result.rules[rule] = (result.rules[rule] ?? 0) + 1;
    result.files[violation.file] = (result.files[violation.file] ?? 0) + 1;
  }

  const checks = [...results.values()];
  const applicable = checks.filter((check) => check.applies);
  const passed = applicable.filter((check) => check.violations === 0).length;

  return {
    rate: applicable.length === 0 ? null : passed / applicable.length,
    passed,
    applicable: applicable.length,
    violations: violations.length,
    checks,
  };
}
