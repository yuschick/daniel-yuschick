import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { handoffDirectory, main } from '../../_shared/scripts/handoff.js';
import { project } from '../../_shared/scripts/project.js';
import { git } from '../../_shared/scripts/verification.js';
import {
  STATE_ROOT,
  describeSite,
  itemForBranch,
  readJson,
  readState,
  reviewReasons,
  runFile,
} from './patch.js';

/*
 ** Writes the PR body from the run's state and its run file, so what the
 ** approver reads is what was checked. /pr verifies the branch with
 ** check-patch.js --pr. On a sweep's branch it writes the sweep's summary.
 */

const branch = git(['branch', '--show-current']).output;
const money = (value) =>
  value === null || value === undefined ? 'unknown' : `$${value.toFixed(2)}`;
const minutes = (seconds) => `${Math.round(seconds / 60)} min`;
const describeCost = (run) =>
  run
    ? `${minutes(run.seconds)}, ${run.turns} turns, ${money(run.listCostUSD)} at list price`
    : 'not logged';

function sweepBody() {
  const sweep = readJson(path.join(STATE_ROOT, 'sweep.json'), null);
  if (!sweep || sweep.branch !== branch) {
    throw new Error('Run this on the sweep branch, after sweep.js --finish.');
  }
  const run = readJson(
    runFile({ startedAt: sweep.startedAt, item: 'sweep' }),
    null,
  );
  const rows = sweep.results.map(
    (result) =>
      `| ${result.item} | ${result.outcome} | ${result.pr ? `#${result.pr.number}${result.pr.isDraft ? ' (draft)' : ''}` : '—'} | ${result.siteUnchanged === true ? 'unchanged' : result.siteUnchanged === false ? '**changed**' : '—'} |`,
  );
  const questions = sweep.results.filter(({ question }) => question);
  return {
    sections: {
      'What’s Changed?': `Records the /patch sweep of ${sweep.startedAt.slice(0, 10)}: ${sweep.results.length} items, ${sweep.results.filter(({ outcome }) => outcome === 'fixed').length} fixed, ${sweep.results.filter(({ outcome }) => outcome === 'blocked').length} blocked. Only its run file changes.\n\n| Item | Outcome | PR | Site |\n| :-- | :-- | :-- | :-- |\n${rows.join('\n')}`,
      'Context & Background':
        questions.length > 0
          ? `Questions for ${project.approver}, each on its own draft PR:\n\n${questions.map(({ item, pr, question }) => `- **${item}**${pr ? ` (#${pr.number})` : ''}: ${question}`).join('\n')}`
          : 'Nothing needs a decision.',
      'Additional Information': `**Sweep:** ${describeCost(run)}${run ? `, of which the orchestrating session took ${run.orchestrator.turns} turns and ${money(run.orchestrator.listCostUSD)}` : ''}. Each item's own cost is in its PR.`,
    },
    draft: false,
  };
}

function itemBody(item) {
  const state = readState(item);
  const run = readJson(runFile(state), null);
  const check = state.checks.filter(({ passed }) => passed).at(-1);
  const gates = state.gates.filter(({ passed }) => passed).at(-1);
  const review = state.reviews.at(-1);
  const reasons = reviewReasons(state);
  const site = gates?.site;
  const siteLine = !site
    ? ''
    : site.isUnchanged
      ? `**The site:** unchanged. All ${site.pageFiles} prerendered page files and every CSS and JS file are the same as on \`${project.defaultBranch}\` (${site.baseline.slice(0, 7)}), byte for byte once build IDs and hashed names are masked.`
      : `**The site:** **changed** (${describeSite(site)}). Pages: ${site.pages
          .slice(0, 15)
          .map(({ page }) => `\`${page}\``)
          .join(
            ', ',
          )}${site.pages.length > 15 ? ', …' : ''}. The cold review judged whether a visitor would notice.`;
  const reviewLine = `**Cold review:** ${
    reasons.length === 0
      ? 'not needed: only this package changed in the lockfile, inside its major, and the site is unchanged.'
      : `${review.verdict} in round ${state.reviews.length} (${reasons.join('; ')}).${review.findings.map(({ level, text }) => `\n- [${level}] ${text}`).join('')}`
  }`;
  const gatesLine = `**Gates:** install, lint, types, build, tests (Storybook in Chromium) and format passed on attempt ${state.gates.length}.`;
  const costLine = `**Run:** ${describeCost(run)}.`;

  if (state.outcome === 'blocked') {
    const alerts =
      state.kind === 'code'
        ? `- [#${state.alert.number}](${state.alert.url}) ${state.alert.rule} at \`${state.alert.path}:${state.alert.line}\``
        : state.alerts
            .map(
              (alert) =>
                `- [#${alert.number}](${alert.url}) **${alert.severity}**: ${alert.summary}`,
            )
            .join('\n');
    return {
      sections: {
        'What’s Changed?': `Records a /patch run that couldn’t fix \`${item}\` safely. Only its run file changes.\n\n**Why:** ${state.blocked.reason}${state.blocked.question ? `\n\n**Question for ${project.approver}:** ${state.blocked.question}` : ''}`,
        'Context & Background': alerts,
        'Additional Information': costLine,
      },
      draft: true,
    };
  }

  if (state.kind === 'code') {
    const { alert } = state;
    return {
      sections: {
        'What’s Changed?': `Fixes code-scanning alert [#${alert.number}](${alert.url}) (**${alert.severity}**, \`${alert.rule}\`) in \`${alert.path}\`, with a test that fails without the fix.`,
        'Context & Background': `${alert.description}\n\nCodeQL said at line ${alert.line}: ${alert.message}\n\nCodeQL runs on this PR, and closes the alert once the fix reaches \`${project.defaultBranch}\`.`,
        'Additional Information': [
          `**Checks:** no dependency changed, every change is inside \`${path.dirname(alert.path).split('/').slice(0, 2).join('/')}\`, and a test changed.`,
          reviewLine,
          gatesLine,
          siteLine,
          costLine,
        ]
          .filter(Boolean)
          .join('\n\n'),
      },
      draft: false,
    };
  }

  const own = check?.changes.find((change) => change.name === item);
  const others = check?.changes.filter((change) => change.name !== item) ?? [];
  const numbers = state.alerts.map(({ number }) => `#${number}`).join(', ');
  return {
    sections: {
      'What’s Changed?': `Moves \`${item}\` from ${own?.removed.join(', ')} to ${own?.added.join(', ')}, which closes Dependabot alerts ${numbers}.${others.length > 0 ? `\n\nAlso changed in the lockfile: ${others.map((change) => `\`${change.name}\` ${change.removed.join(', ') || 'new'} → ${change.added.join(', ') || 'removed'}`).join('; ')}.` : ''}`,
      'Context & Background': `${state.alerts.map((alert) => `- [#${alert.number}](${alert.url}) **${alert.severity}**: ${alert.summary} (\`${alert.range}\`, fixed in ${alert.patched})`).join('\n')}${state.pull ? `\n\nThis replaces Dependabot’s [#${state.pull.number}](${state.pull.url}).` : ''}\n\nGitHub closes the alerts when it rescans \`${project.defaultBranch}\` after the merge.`,
      'Additional Information': [
        `**Checks:** no installed version of \`${item}\` is in an open alert’s range; only dependency files changed; every new version is at least ${project.patch.minReleaseAgeDays} days old.`,
        gatesLine,
        siteLine,
        reviewLine,
        costLine,
      ]
        .filter(Boolean)
        .join('\n\n'),
    },
    draft: false,
  };
}

const item = itemForBranch(branch);
let body;
if (branch.startsWith('patch/sweep-')) body = sweepBody();
else if (item) body = itemBody(item);
else throw new Error('Run this on a patch/ branch /patch made.');

const text = Object.entries(body.sections).map(
  ([heading, content]) => `## ${heading}\n\n${content}\n`,
);
mkdirSync(handoffDirectory(branch), { recursive: true });
writeFileSync(`${handoffDirectory(branch)}/body.md`, text.join('\n'));
await main({ skill: 'patch', draft: body.draft });
