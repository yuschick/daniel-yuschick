import { main } from '../../_shared/scripts/handoff.js';
import { APPROVAL_REF, project } from '../../_shared/scripts/project.js';
import { componentPaths, git } from '../../_shared/scripts/verification.js';

/**
 * A spec amendment the approver approved at the prompt goes in the PR as its
 * diff, written here so the author can't leave it out or describe it instead.
 *
 * @param {Record<string, string>} body
 * @param {string} branch
 * @returns {Record<string, string>}
 */
function addSpecAmendments(body, branch) {
  const component = branch.replace(/^implement\//, '');
  const { spec, kind } = componentPaths(component);
  // A page build may amend the other page specs it builds on, too.
  const { output } = git([
    'diff',
    `${APPROVAL_REF}...HEAD`,
    '--',
    kind === 'page' ? project.pages.specs : spec,
  ]);
  if (!output) return body;
  return {
    ...body,
    'Spec amendments': [
      'Approved at the prompt during the build. Merging this PR approves them into the spec.',
      '',
      '```diff',
      output,
      '```',
    ].join('\n'),
  };
}

// A build's PR is always a draft: marking it ready is the approver's call.
await main({ skill: 'implement', draft: true, extend: addSpecAmendments });
