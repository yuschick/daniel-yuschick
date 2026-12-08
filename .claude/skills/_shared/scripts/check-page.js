import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { isSpecChangeAccepted } from './approval.js';
import {
  changedSince,
  checkRawColors,
  checkScope,
  checkSuppressions,
  checkTokensExist,
  isExampleFile,
  readApprovedSpec,
} from './check-component.js';
import { checkPageSpec } from './page-spec.js';
import { APPROVAL_REF, project } from './project.js';
import {
  classifyPath,
  componentPaths,
  hashFile,
  readApprovals,
} from './verification.js';

const MANIFEST = project.paths.tokensManifest;
const SCRIPT = /\.(?:[cm]?js|tsx?)$/;
const TEXT = /\.(?:css|[cm]?js|json|md|tsx?)$/;

/**
 * What a page build is held to beyond lint, types, tests and format: its spec
 * keeps what a review needs, every change is in scope, and what it changed in
 * the app uses only real tokens, colors from tokens and tracked suppressions.
 * A page has no API or token table of its own, so the review judges the rest.
 *
 * @param {{ page: string, changedFiles: string[], read: (file: string) => string | null, specText: string, manifestTokens: Record<string, unknown>, isApproved: (file: string) => boolean }} options
 * @returns {string[]}
 */
export function checkPage({
  page,
  changedFiles,
  read,
  specText,
  manifestTokens,
  isApproved,
}) {
  const { spec } = componentPaths(page);
  const changed = Object.fromEntries(
    changedFiles
      .filter(
        (file) =>
          TEXT.test(file) && classifyPath(file, page, 'page') === 'allow',
      )
      .map((file) => [file, read(file)])
      .filter(([, source]) => source !== null),
  );
  const shippedScripts = Object.fromEntries(
    Object.entries(changed).filter(
      ([file]) => SCRIPT.test(file) && !isExampleFile(file),
    ),
  );
  return [
    ...checkPageSpec(specText),
    ...checkScope({
      changedFiles,
      component: page,
      spec,
      facts: null,
      isApproved,
      kind: 'page',
    }),
    ...checkTokensExist({ sources: changed, manifestTokens }),
    ...checkSuppressions({ sources: changed }),
    ...checkRawColors({ sources: shippedScripts }),
  ];
}

export function main({ skill = 'implement' } = {}) {
  const { values } = parseArgs({
    options: {
      page: { type: 'string' },
      base: { type: 'string', default: APPROVAL_REF },
    },
  });
  if (!values.page) throw new Error('Usage: check-page.js --page <name>');

  const paths = componentPaths(values.page, skill);
  if (paths.kind !== 'page') {
    throw new Error(
      `${values.page} has no page spec in ${project.pages.specs}.`,
    );
  }
  const approvals = readApprovals(paths.cache);
  const errors = checkPage({
    page: values.page,
    changedFiles: changedSince(values.base),
    read: (file) =>
      existsSync(resolve(file)) ? readFileSync(resolve(file), 'utf8') : null,
    specText: readFileSync(resolve(paths.spec), 'utf8'),
    manifestTokens: JSON.parse(readFileSync(resolve(MANIFEST), 'utf8')).tokens,
    // Every page spec takes an amendment the same way as the build's own: an
    // editorial edit stands, and a contract change needs the approver's prompt.
    isApproved: (file) =>
      file.startsWith(`${project.pages.specs}/`) && file.endsWith('.md')
        ? existsSync(resolve(file)) &&
          isSpecChangeAccepted({
            file,
            approved: readApprovedSpec(file, values.base),
            approvals,
          })
        : approvals[file] === hashFile(file),
  });

  for (const error of errors) console.error(`ERROR: ${error}`);
  console.log(`${errors.length} errors.`);
  if (errors.length > 0) process.exitCode = 1;
}
