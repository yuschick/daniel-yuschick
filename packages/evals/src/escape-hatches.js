/**
 * Escape hatches are the places code steps around a rule: lint and type
 * suppressions. They're feedback, not failures, so each one is kept with the
 * reason it gives, and the tally says how many meet GEN-01: the exact rule,
 * why, and a path to resolution (a TODO or a tracking issue).
 */

/** @typedef {'eslint' | 'stylelint' | 'typescript'} EscapeHatchTool */

/**
 * @typedef {object} EscapeHatch
 * @property {string} file Relative to the repository root
 * @property {number} line
 * @property {EscapeHatchTool} tool
 * @property {string} directive Such as `eslint-disable-next-line`
 * @property {string[]} rules The rules it names; always empty for TypeScript
 * @property {string | null} reason The explanation it gives, if any
 * @property {boolean} isTracked It gives a TODO or a tracking issue
 * @property {boolean} meetsGen01 It names its rule (where a tool has rules),
 *   explains itself and is tracked; `@ts-ignore` and `@ts-nocheck` never do
 */

/**
 * @typedef {object} EscapeHatchSummary
 * @property {number} total
 * @property {number} meetingGen01
 * @property {Record<EscapeHatchTool, number>} byTool
 * @property {Record<string, number>} byRule Each named rule, or the
 *   TypeScript directive, by how often it's suppressed
 * @property {EscapeHatch[]} items
 */

// A directive only counts inside a comment: `//`, `/*` or JSX's `{/*`
const DIRECTIVE =
  /(?:\/\/|\/\*)\s*(eslint-disable(?:-next-line|-line)?|stylelint-disable(?:-next-line|-line)?|@ts-(?:expect-error|ignore|nocheck))(?=[\s*:]|$)(.*)$/gm;

// GEN-01's path to resolution: a TODO or a tracking issue. Kept identical to
// RESOLUTION in @dy/configs' dy/suppression-resolution and check-component
const TRACKED = /\bTODO\b|#\d+|\/issues\/\d+/;

/**
 * @param {string} directive
 * @returns {EscapeHatchTool}
 */
function toolOf(directive) {
  if (directive.startsWith('eslint')) {
    return 'eslint';
  }
  return directive.startsWith('stylelint') ? 'stylelint' : 'typescript';
}

/**
 * Splits what follows a directive into the rules it names and its reason.
 * ESLint and Stylelint separate the two with ` -- `; TypeScript takes the
 * rest of the line, after an optional `--` or `:`.
 *
 * @param {EscapeHatchTool} tool
 * @param {string} rest
 * @returns {{ rules: string[], reason: string | null }}
 */
function parseRest(tool, rest) {
  const text = rest.replace(/\*\/\s*\}?\s*$/, '').trim();

  if (tool === 'typescript') {
    const reason = text.replace(/^(--|:)\s*/, '').trim();
    return { rules: [], reason: reason || null };
  }

  const separator = text.indexOf('--');
  const ruleText = separator === -1 ? text : text.slice(0, separator);
  const reason =
    separator === -1 ? '' : text.slice(separator + '--'.length).trim();

  return {
    rules: ruleText
      .split(',')
      .map((rule) => rule.trim())
      .filter(Boolean),
    reason: reason || null,
  };
}

/**
 * @param {{ file: string, text: string }} source `file` relative to the root
 * @returns {EscapeHatch[]}
 */
export function findEscapeHatches({ file, text }) {
  return [...text.matchAll(DIRECTIVE)].map((match) => {
    const directive = /** @type {string} */ (match[1]);
    const tool = toolOf(directive);
    const { rules, reason } = parseRest(tool, match[2] ?? '');
    const isTracked = reason !== null && TRACKED.test(reason);
    const isForbidden =
      directive === '@ts-ignore' || directive === '@ts-nocheck';
    const namesRule = tool === 'typescript' || rules.length > 0;

    return {
      file,
      line: text.slice(0, match.index).split('\n').length,
      tool,
      directive,
      rules,
      reason,
      isTracked,
      meetsGen01: !isForbidden && namesRule && reason !== null && isTracked,
    };
  });
}

/**
 * @param {EscapeHatch[]} items
 * @returns {EscapeHatchSummary}
 */
export function summarizeEscapeHatches(items) {
  /** @type {Record<EscapeHatchTool, number>} */
  const byTool = { eslint: 0, stylelint: 0, typescript: 0 };
  /** @type {Record<string, number>} */
  const byRule = {};

  for (const item of items) {
    byTool[item.tool] += 1;
    for (const rule of item.rules.length > 0 ? item.rules : [item.directive]) {
      byRule[rule] = (byRule[rule] ?? 0) + 1;
    }
  }

  return {
    total: items.length,
    meetingGen01: items.filter((item) => item.meetsGen01).length,
    byTool,
    byRule,
    items,
  };
}
