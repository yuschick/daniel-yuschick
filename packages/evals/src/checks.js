/**
 * The checks a score is made of: one per standard a tool enforces (see the
 * "Enforced vs. advisory" table in AGENTS.md), plus one baseline per tool for
 * the rules no standard names. Advisory rules aren't here: they need a judge,
 * which comes with the eval ladder.
 *
 * A check applies to a scored set of files only when the set holds the kind
 * of file it can fail on, so a folder of CSS isn't credited with passing
 * GEN-02.
 */

/** @typedef {'script' | 'typescript' | 'jsx' | 'css'} FileKind */
/** @typedef {'eslint' | 'stylelint'} Tool */

/**
 * @typedef {object} Check
 * @property {string} id A standard's rule ID, `A11Y` for the statically
 *   checkable part of `A11Y-*`, or `baseline:<tool>`
 * @property {string} title
 * @property {FileKind[]} appliesTo The check applies if any of these is scored
 */

/** @type {Check[]} */
export const CHECKS = [
  {
    id: 'GEN-01',
    title: 'Suppression discipline',
    appliesTo: ['script', 'css'],
  },
  { id: 'GEN-02', title: 'Descriptive identifiers', appliesTo: ['script'] },
  { id: 'TS-01', title: 'Rest spread naming', appliesTo: ['jsx'] },
  { id: 'TS-05', title: 'Hook return types', appliesTo: ['jsx'] },
  { id: 'TS-06', title: 'No `any`', appliesTo: ['typescript'] },
  { id: 'TS-07', title: 'Unions over enums', appliesTo: ['typescript'] },
  {
    id: 'TS-09',
    title: 'Casts are the last resort',
    appliesTo: ['typescript'],
  },
  { id: 'RX-01', title: 'Component definition', appliesTo: ['jsx'] },
  { id: 'RX-02', title: 'Ref naming', appliesTo: ['jsx'] },
  { id: 'RX-04', title: 'Named exports only', appliesTo: ['script'] },
  { id: 'RX-05', title: 'Entry points, no barrels', appliesTo: ['script'] },
  { id: 'RX-06', title: 'One component per file', appliesTo: ['jsx'] },
  { id: 'FS-06', title: 'Aliased imports', appliesTo: ['script'] },
  {
    id: 'A11Y',
    title: 'Accessibility, statically checkable',
    appliesTo: ['jsx'],
  },
  { id: 'CSS-01', title: 'Class naming', appliesTo: ['css'] },
  { id: 'CSS-02', title: 'Cascade layers', appliesTo: ['css'] },
  { id: 'CSS-07', title: 'Tokens only', appliesTo: ['css'] },
  { id: 'CSS-08', title: 'Forced colors', appliesTo: ['css'] },
  { id: 'CSS-10', title: 'Logical properties', appliesTo: ['css'] },
  { id: 'CSS-14', title: 'Shorthands', appliesTo: ['css'] },
  { id: 'baseline:eslint', title: 'Other ESLint rules', appliesTo: ['script'] },
  {
    id: 'baseline:stylelint',
    title: 'Other Stylelint rules',
    appliesTo: ['css'],
  },
];

const CHECK_IDS = new Set(CHECKS.map((check) => check.id));

/**
 * Tool rules by the standard they enforce. The first match wins; a rule that
 * matches nothing counts toward its tool's baseline.
 *
 * @type {{ tool: Tool, rule: string | RegExp, check: string }[]}
 */
export const RULE_MAP = [
  {
    tool: 'eslint',
    rule: /^@eslint-community\/eslint-comments\//,
    check: 'GEN-01',
  },
  { tool: 'eslint', rule: 'dy/suppression-resolution', check: 'GEN-01' },
  {
    tool: 'eslint',
    rule: '@typescript-eslint/ban-ts-comment',
    check: 'GEN-01',
  },
  { tool: 'eslint', rule: 'id-length', check: 'GEN-02' },
  { tool: 'eslint', rule: 'dy/rest-spread-name', check: 'TS-01' },
  { tool: 'eslint', rule: 'dy/hook-return-name', check: 'TS-05' },
  {
    tool: 'eslint',
    rule: '@typescript-eslint/no-explicit-any',
    check: 'TS-06',
  },
  { tool: 'eslint', rule: /^@typescript-eslint\/no-unsafe-/, check: 'TS-06' },
  {
    tool: 'eslint',
    rule: '@eslint-react/no-missing-component-display-name',
    check: 'RX-01',
  },
  { tool: 'eslint', rule: 'dy/ref-naming', check: 'RX-02' },
  { tool: 'eslint', rule: 'import-x/no-default-export', check: 'RX-04' },
  { tool: 'eslint', rule: 'dy/one-component-per-file', check: 'RX-06' },
  { tool: 'eslint', rule: /^jsx-a11y-x\//, check: 'A11Y' },
  { tool: 'stylelint', rule: /^--report-/, check: 'GEN-01' },
  { tool: 'stylelint', rule: 'selector-class-pattern', check: 'CSS-01' },
  {
    tool: 'stylelint',
    rule: 'defensive-css/require-at-layer',
    check: 'CSS-02',
  },
  { tool: 'stylelint', rule: 'color-named', check: 'CSS-07' },
  { tool: 'stylelint', rule: 'color-no-hex', check: 'CSS-07' },
  {
    tool: 'stylelint',
    rule: 'declaration-property-unit-disallowed-list',
    check: 'CSS-07',
  },
  {
    tool: 'stylelint',
    rule: 'declaration-property-value-allowed-list',
    check: 'CSS-07',
  },
  { tool: 'stylelint', rule: 'function-disallowed-list', check: 'CSS-07' },
  {
    tool: 'stylelint',
    rule: 'dy/system-colors-in-forced-colors',
    check: 'CSS-08',
  },
  { tool: 'stylelint', rule: /^logical-css\//, check: 'CSS-10' },
  { tool: 'stylelint', rule: 'dy/prefer-shorthand', check: 'CSS-14' },
];

/**
 * Shared rules such as `no-restricted-syntax` carry several standards, so
 * their messages name the one they enforce: "… (TS-07)."
 */
const CITED_CHECK = /\(([A-Z0-9]+-\d{2})\)\.?\s*$/;

/** ESLint reports an unused disable directive with no rule ID. */
const UNUSED_DIRECTIVE = /^Unused eslint-disable directive/;

/**
 * @param {{ tool: Tool, rule: string | null, message: string }} violation
 *   `rule` is null for a parse error or an unused disable directive
 * @returns {string} The ID of the check it counts against
 */
export function checkFor({ tool, rule, message }) {
  const cited = CITED_CHECK.exec(message)?.[1];
  if (cited && CHECK_IDS.has(cited)) {
    return cited;
  }
  if (rule === null) {
    return tool === 'eslint' && UNUSED_DIRECTIVE.test(message)
      ? 'GEN-01'
      : `baseline:${tool}`;
  }
  const match = RULE_MAP.find(
    (entry) =>
      entry.tool === tool &&
      (typeof entry.rule === 'string'
        ? entry.rule === rule
        : entry.rule.test(rule)),
  );
  return match?.check ?? `baseline:${tool}`;
}

/**
 * @param {string} file
 * @returns {FileKind[]}
 */
export function fileKinds(file) {
  if (file.endsWith('.css')) {
    return ['css'];
  }
  if (/\.tsx$/.test(file)) {
    return ['script', 'typescript', 'jsx'];
  }
  if (/\.(ts|mts|cts)$/.test(file)) {
    return ['script', 'typescript'];
  }
  if (/\.jsx$/.test(file)) {
    return ['script', 'jsx'];
  }
  return ['script'];
}
