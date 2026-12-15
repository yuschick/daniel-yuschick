import { mkdirSync, writeFileSync } from 'node:fs';

import { handoffDirectory, main } from '../../_shared/scripts/handoff.js';
import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import { packageForBranch, readJson, readState } from './patch.js';

/*
 ** Step 6. Writes the PR body from the run's state and its logged cost, so
 ** what the approver reads is what was checked. /pr verifies the branch with
 ** check-patch.js --pr.
 */

const branch = git(['branch', '--show-current']).output;
const name = packageForBranch(branch);
if (!name)
  throw new Error('Run this on the patch/<package> branch /patch made.');

const state = readState(name);
const runs = readJson(project.patch.runs, []);
const run = runs.findLast((entry) => entry.package === name);
const check = state.checks.filter(({ passed }) => passed).at(-1);
const own = check?.changes.find((change) => change.name === name);
const others = check?.changes.filter((change) => change.name !== name) ?? [];

const alertList = state.alerts
  .map(
    (alert) =>
      `- [#${alert.number}](${alert.url}) **${alert.severity}**: ${alert.summary} (\`${alert.range}\`, fixed in ${alert.patched})`,
  )
  .join('\n');
const numbers = state.alerts.map(({ number }) => `#${number}`).join(', ');
const minutes = (seconds) => `${Math.round(seconds / 60)} min`;
const cost = run
  ? `${minutes(run.seconds)}, ${run.turns} turns, ${run.listCostUSD === null ? 'cost unknown' : `$${run.listCostUSD.toFixed(2)} at list price`}`
  : 'not logged';

const sections =
  state.outcome === 'blocked'
    ? {
        'What’s Changed?': `Records a /patch run that couldn’t fix \`${name}\` safely. Nothing but the run log changes.\n\n**Why:** ${state.blocked.reason}${state.blocked.question ? `\n\n**Question for ${project.approver}:** ${state.blocked.question}` : ''}`,
        'Context & Background': `The open alerts:\n\n${alertList}`,
        'Additional Information': `**Run:** ${cost}.`,
      }
    : {
        'What’s Changed?': `Moves \`${name}\` from ${own?.removed.join(', ')} to ${own?.added.join(', ')}, which closes Dependabot alerts ${numbers}.${others.length > 0 ? `\n\nAlso changed in the lockfile: ${others.map((change) => `\`${change.name}\` ${change.removed.join(', ') || 'new'} → ${change.added.join(', ') || 'removed'}`).join('; ')}.` : ''}`,
        'Context & Background': `${alertList}${state.pull ? `\n\nThis replaces Dependabot’s [#${state.pull.number}](${state.pull.url}).` : ''}\n\nGitHub closes the alerts when it rescans \`main\` after the merge.`,
        'Additional Information': [
          `**Checks:** no installed version of \`${name}\` is in an open alert’s range; only dependency files changed; every new version is at least ${project.patch.minReleaseAgeDays} days old.`,
          `**Cold review:** ${
            state.reviews.length === 0
              ? 'not needed: only this package changed in the lockfile, inside its major.'
              : `${state.reviews.at(-1).verdict} in round ${state.reviews.length} (${check.reviewReasons.join('; ')}).${state.reviews
                  .at(-1)
                  .findings.map(({ level, text }) => `\n- [${level}] ${text}`)
                  .join('')}`
          }`,
          `**Gates:** install, lint, types, build, tests (Storybook in Chromium) and format passed on attempt ${state.gates.length}.`,
          `**Run:** ${cost}.`,
        ].join('\n\n'),
      };

const body = Object.entries(sections).map(
  ([heading, text]) => `## ${heading}\n\n${text}\n`,
);
mkdirSync(handoffDirectory(branch), { recursive: true });
writeFileSync(`${handoffDirectory(branch)}/body.md`, body.join('\n'));
await main({ skill: 'patch', draft: false });
