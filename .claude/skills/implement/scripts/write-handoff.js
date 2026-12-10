import { main } from '../../_shared/scripts/handoff.js';
import { APPROVAL_REF, project } from '../../_shared/scripts/project.js';
import { isSameContract } from '../../_shared/scripts/spec-contract.js';
import { componentPaths, git } from '../../_shared/scripts/verification.js';

/**
 * A spec amendment goes in the PR as its diff, written here so the author
 * can't leave it out or describe it instead. Merging the PR approves it, so
 * one that changes the contract is named first, where the approver sees it.
 *
 * @param {Record<string, string>} body
 * @param {string} branch
 * @returns {Record<string, string>}
 */
function addSpecAmendments(body, branch) {
  const component = branch.replace(/^implement\//, '');
  const { spec, kind } = componentPaths(component);
  // A page build may amend the other page specs it builds on, too.
  const scope = kind === 'page' ? project.pages.specs : spec;
  const { output } = git(['diff', `${APPROVAL_REF}...HEAD`, '--', scope]);
  if (!output) return body;
  const changed = git([
    'diff',
    '--name-only',
    `${APPROVAL_REF}...HEAD`,
    '--',
    scope,
  ]).output.split('\n');
  const contractChanges = changed.filter((file) => {
    if (!file.endsWith('.md')) return false;
    const approved = git(['show', `${APPROVAL_REF}:${file}`]);
    const built = git(['show', `HEAD:${file}`]);
    return (
      !approved.ok ||
      !built.ok ||
      !isSameContract(built.output, approved.output)
    );
  });
  const summary =
    contractChanges.length === 0
      ? 'Editorial only: the contract is as approved.'
      : `**Changes the contract:** ${contractChanges.map((file) => `\`${file}\``).join(', ')}. Check these before you merge.`;
  return {
    ...body,
    'Spec amendments': [
      `${summary} Merging this PR approves every amendment into the spec.`,
      '',
      '```diff',
      output,
      '```',
    ].join('\n'),
  };
}

// A build's PR is always a draft: marking it ready is the approver's call.
await main({ skill: 'implement', draft: true, extend: addSpecAmendments });
