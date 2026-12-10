import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { APPROVAL_REF, project } from './project.js';
import { parseSpec, partFactsPath, specParts } from './spec.js';
import { git } from './verification.js';

/**
 * A spec is approved when it is on the default branch: merging its PR is the
 * approval, and nothing in the file records it. Both the spec and its facts
 * must match the approved copies, and no question may be left open. The one
 * exception is the spec Markdown, which a build may amend: the build PR shows
 * the diff, flags any change to the contract, and merging it approves both.
 *
 * A part with its own Figma component has its own facts, held to the same rule.
 *
 * @param {{ spec: { local: string, approved: string | null }, facts: { local: string, approved: string | null } | null, partFacts?: { name: string, local: string | null, approved: string | null }[] }} options
 * @returns {string[]}
 */
export function checkSpecApproval({ spec, facts, partFacts = [] }) {
  const errors = [];
  // A page spec has no facts: it names the frames its review compares with.
  const files = [
    ['spec', spec],
    ...(facts === null ? [] : [['facts', facts]]),
    ...partFacts.map((part) => [`${part.name} facts`, part]),
  ];
  for (const [label, file] of files) {
    if (file.approved === null) {
      errors.push(
        `The ${label} isn't on ${APPROVAL_REF}, so it isn't approved.`,
      );
    } else if (label !== 'spec' && file.approved !== file.local) {
      errors.push(
        `The ${label} differs from the approved copy on ${APPROVAL_REF}.`,
      );
    }
  }
  const { sections } = parseSpec(spec.local);
  const openQuestions = sections.get('Open questions')?.text.join('\n').trim();
  // A component spec always has the section. A page spec may leave it out,
  // since its "Content to confirm" stand-ins are approved with the spec.
  const isAnswered =
    openQuestions === 'None.' ||
    (facts === null && openQuestions === undefined);
  if (!isAnswered) {
    errors.push('The spec has open questions.');
  }
  return errors;
}

/**
 * Fetches the default branch and reads the spec and facts both as they are on
 * disk and as they were approved.
 *
 * @param {{ spec: string, facts: string | null, cache: string }} paths
 * @returns {Promise<{ error: string } | { spec: { local: string, approved: string | null }, facts: { local: string, approved: string | null } | null, partFacts: { name: string, local: string | null, approved: string | null }[] }>}
 */
export async function readApproval(paths) {
  if (!git(['fetch', 'origin', project.defaultBranch, '--quiet']).ok) {
    return { error: `Couldn't fetch ${APPROVAL_REF}.` };
  }
  const readApproved = (file) => {
    const { ok, output } = git(['show', `${APPROVAL_REF}:${file}`]);
    return ok ? output : null;
  };
  const readLocal = async (file) =>
    (await readFile(resolve(file), 'utf8')).trim();
  return {
    spec: {
      local: await readLocal(paths.spec),
      approved: readApproved(paths.spec),
    },
    facts:
      paths.facts === null
        ? null
        : {
            local: await readLocal(paths.facts),
            approved: readApproved(paths.facts),
          },
    partFacts: await Promise.all(
      specParts(parseSpec(await readLocal(paths.spec)).meta).map(
        async ({ name }) => {
          const file = partFactsPath(paths.facts, name);
          return {
            name,
            local: await readLocal(file).catch(() => null),
            approved: readApproved(file),
          };
        },
      ),
    ),
  };
}
