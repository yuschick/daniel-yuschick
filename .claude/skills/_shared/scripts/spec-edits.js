import { readSpecErrors } from './check-spec.js';
import { APPROVAL_REF, project } from './project.js';
import { git } from './verification.js';

/*
 ** A /tidy branch may change approved specs, but only their Markdown: never
 ** facts, never another file. Both /tidy and /pr check that here, so the rule
 ** the skill follows is the rule its PR is verified by.
 */

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SPEC_MARKDOWN = new RegExp(
  `^${escape(project.paths.specs)}/([a-z0-9-]+)/\\1\\.md$`,
);

/**
 * Files changed since the branch left `base`, committed or not, so the same
 * check runs before /tidy commits and when /pr verifies.
 *
 * @param {string} [base]
 */
export function changedFiles(base = APPROVAL_REF) {
  const mergeBase = git(['merge-base', base, 'HEAD']);
  if (!mergeBase.ok) throw new Error(`Couldn't find where HEAD left ${base}.`);
  const { ok, output } = git(['diff', '--name-only', mergeBase.output]);
  if (!ok) throw new Error(`Couldn't diff against ${base}.`);
  return output.split('\n').filter(Boolean);
}

/**
 * @param {string[]} allFiles Paths the branch changes.
 * @returns {{ specs: string[], errors: string[] }} The changed specs' component names, and any file a spec edit may not touch.
 */
export function classifySpecEdits(allFiles) {
  // A conformance record is /pr's, committed by its script, not the edit's
  const files = allFiles.filter(
    (file) => !file.startsWith(`${project.paths.evalsLog}/`),
  );
  const specs = [];
  const errors = [];
  for (const file of files) {
    const match = file.match(SPEC_MARKDOWN);
    if (match) specs.push(match[1]);
    else errors.push(`${file}: a spec edit may change only spec Markdown.`);
  }
  if (files.length === 0) errors.push('The branch changes nothing.');
  return { specs, errors };
}

/**
 * Every changed file is a spec's Markdown, and every changed spec is ready to
 * build against its unchanged facts.
 *
 * @param {{ files?: string[] }} [options]
 * @returns {Promise<string[]>}
 */
export async function readSpecEditErrors({ files = changedFiles() } = {}) {
  const { specs, errors } = classifySpecEdits(files);
  const { specs: root } = project.paths;
  for (const component of specs) {
    const specErrors = await readSpecErrors({
      spec: `${root}/${component}/${component}.md`,
      facts: `${root}/${component}/${component}.facts.json`,
      isReady: true,
    });
    errors.push(...specErrors.map((error) => `${component}: ${error}`));
  }
  return errors;
}
