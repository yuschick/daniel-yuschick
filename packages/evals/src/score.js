import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { ESLint } from 'eslint';
import stylelint from 'stylelint';

import {
  ADOPTION_RULE,
  adoptionPlugin,
  summarizeAdoption,
} from './adoption.js';
import { summarizeConformance } from './conformance.js';
import { findEscapeHatches, summarizeEscapeHatches } from './escape-hatches.js';

/** @typedef {import('./targets.js').Target} Target */
/** @typedef {import('./conformance.js').Violation} Violation */

/**
 * @typedef {object} TargetScore
 * @property {'code'} medium
 * @property {string} name
 * @property {string} workspace
 * @property {string[]} paths What was scored, relative to the root; the
 *   workspace itself unless `--path` narrowed it
 * @property {number} files
 * @property {number} lines
 * @property {import('./conformance.js').ConformanceSummary} conformance
 * @property {import('./escape-hatches.js').EscapeHatchSummary} escapeHatches
 * @property {import('./adoption.js').AdoptionSummary | null} adoption `null`
 *   for the library, which is the system rather than a consumer of it
 * @property {string[]} unparsed Files a tool couldn't parse, so their rules
 *   went unchecked
 */

/** ESLint warns about an ignored file only when it's named directly. */
const IGNORED_FILE = /^File ignored/;

/**
 * @param {string} root
 * @param {string} absolutePath
 */
const relativeTo = (root, absolutePath) =>
  path.relative(root, absolutePath).split(path.sep).join('/');

/**
 * Runs the workspace's own ESLint config, plus the adoption rule for apps.
 *
 * @param {{ root: string, target: Target, patterns: string[] }} options
 */
async function runEslint({ root, target, patterns }) {
  const cwd = path.join(root, target.workspace);
  const eslint = new ESLint({
    cwd,
    errorOnUnmatchedPattern: false,
    ...(target.role === 'app'
      ? {
          overrideConfig: [
            {
              files: ['**/*.{jsx,tsx}'],
              plugins: { 'dy-evals': adoptionPlugin },
              rules: { [ADOPTION_RULE]: 'warn' },
            },
          ],
        }
      : {}),
  });
  const results = await eslint.lintFiles(patterns);

  /** @type {Violation[]} */
  const violations = [];
  /** @type {string[]} */
  const adoption = [];
  /** @type {string[]} */
  const files = [];
  /** @type {string[]} */
  const unparsed = [];

  for (const result of results) {
    const file = relativeTo(root, result.filePath);
    const messages = result.messages.filter(
      (message) =>
        !(message.ruleId === null && IGNORED_FILE.test(message.message)),
    );
    if (messages.length < result.messages.length && messages.length === 0) {
      continue;
    }
    files.push(file);

    for (const message of messages) {
      if (message.ruleId === ADOPTION_RULE) {
        adoption.push(message.message);
        continue;
      }
      if (message.fatal) {
        unparsed.push(file);
      }
      violations.push({
        tool: 'eslint',
        rule: message.ruleId,
        message: message.message,
        file,
        line: message.line,
      });
    }
  }

  return { files, violations, adoption, unparsed };
}

/**
 * The folder Stylelint covers for a pattern, or `null` when the pattern lies
 * outside the folder the workspace's `lint` script styles.
 *
 * @param {Target} target
 * @param {string} pattern Relative to the workspace
 * @returns {string | null}
 */
export function stylesWithin(target, pattern) {
  if (target.styles === '.') {
    return pattern;
  }
  if (pattern === '.') {
    return target.styles;
  }
  return pattern === target.styles || pattern.startsWith(`${target.styles}/`)
    ? pattern
    : null;
}

/**
 * Runs Stylelint the way each workspace's `lint` script does, over
 * `**\/*.css`, so its config is found from each file.
 *
 * @param {{ root: string, target: Target, patterns: string[] }} options
 */
async function runStylelint({ root, target, patterns }) {
  const cwd = path.join(root, target.workspace);
  const files = patterns.flatMap((pattern) => {
    const styles = stylesWithin(target, pattern);
    if (styles === null) {
      return [];
    }
    return styles.endsWith('.css')
      ? [styles]
      : [path.posix.join(styles, '**/*.css')];
  });

  /** @type {Violation[]} */
  const violations = [];
  /** @type {string[]} */
  const scored = [];
  /** @type {string[]} */
  const unparsed = [];

  // Stylelint refuses an empty list of globs
  if (files.length === 0) {
    return { files: scored, violations, unparsed };
  }
  const { results } = await stylelint.lint({
    cwd,
    files,
    allowEmptyInput: true,
  });

  for (const result of results) {
    if (result.ignored || !result.source) {
      continue;
    }
    const file = relativeTo(root, result.source);
    scored.push(file);

    for (const warning of result.warnings) {
      if (warning.rule === 'CssSyntaxError') {
        unparsed.push(file);
      }
      violations.push({
        tool: 'stylelint',
        rule: warning.rule === 'CssSyntaxError' ? null : warning.rule,
        // Stylelint ends each message with its rule, which isn't a citation
        message: warning.text.replace(/\s*\([^)]*\)$/, ''),
        file,
        line: warning.line,
      });
    }
  }

  return { files: scored, violations, unparsed };
}

/**
 * Scores one target: its conformance to the rules tools check, its escape
 * hatches and, for apps, its adoption of the system.
 *
 * @param {{ root: string, target: Target, paths?: string[] }} options
 *   `paths`, relative to the root, narrow the score to part of the workspace
 * @returns {Promise<TargetScore>}
 */
export async function scoreTarget({ root, target, paths = [] }) {
  const scoped = paths.length > 0 ? paths : [target.workspace];
  const patterns = scoped.map(
    (scopedPath) =>
      path.posix.relative(target.workspace, scopedPath.replace(/\/+$/, '')) ||
      '.',
  );

  const [eslintResults, stylelintResults] = await Promise.all([
    runEslint({ root, target, patterns }),
    runStylelint({ root, target, patterns }),
  ]);

  const files = [
    ...new Set([...eslintResults.files, ...stylelintResults.files]),
  ].sort();
  const texts = await Promise.all(
    files.map((file) => readFile(path.join(root, file), 'utf8')),
  );

  return {
    medium: 'code',
    name: target.name,
    workspace: target.workspace,
    paths: scoped,
    files: files.length,
    lines: texts.reduce((total, text) => total + text.split('\n').length, 0),
    conformance: summarizeConformance({
      files,
      violations: [...eslintResults.violations, ...stylelintResults.violations],
    }),
    escapeHatches: summarizeEscapeHatches(
      files.flatMap((file, index) =>
        findEscapeHatches({ file, text: /** @type {string} */ (texts[index]) }),
      ),
    ),
    adoption:
      target.role === 'app' ? summarizeAdoption(eslintResults.adoption) : null,
    unparsed: [
      ...new Set([...eslintResults.unparsed, ...stylelintResults.unparsed]),
    ].sort(),
  };
}
