import { Unstyled } from '@storybook/addon-docs/blocks';
import { metrics } from 'virtual:dy-metrics';

import { Callout } from '@dy/react';

import {
  formatCost,
  formatCount,
  formatDate,
  formatPercent,
  pluralize,
} from './format';
import styles from './metrics.module.css';
import { RulesMet } from './RulesMet';
import { StatTile } from './StatTile';
import { toWorkspaceLabel } from './workspaces';

/** The first-pass rate of a skill's runs that were reviewed. */
function countFirstPasses(skill: string) {
  const reviewed = metrics.runs.filter(
    (run) => run.skill === skill && run.reviewRounds.length > 0,
  );
  const passed = reviewed.filter(
    (run) => run.reviewRounds[0]?.verdict === 'PASS',
  );
  return { passed: passed.length, reviewed: reviewed.length };
}

/**
 * The page's headline numbers: how much the log holds, how the builds fare,
 * what's measured so far and the rules each workspace meets now.
 */
export const AtAGlance = function AtAGlance() {
  const { invalidFiles, pullRequests, runs, workspaces } = metrics;
  const firstPullRequest = pullRequests.at(0);
  const latestPullRequest = pullRequests.at(-1);
  const skillCount = new Set(runs.map((run) => run.skill)).size;
  const builds = countFirstPasses('implement');

  const latestScores = workspaces.flatMap((workspace) => {
    const score = latestPullRequest?.workspaces[workspace];
    return score ? [{ score, workspace }] : [];
  });
  const escapeHatches = latestScores.reduce(
    (total, { score }) => total + score.escapeHatches,
    0,
  );

  const measuredRuns = runs.filter((run) => run.usage !== null);
  const measuredCost = measuredRuns.reduce(
    (total, run) => total + (run.usage?.listCostUSD ?? 0),
    0,
  );

  return (
    <Unstyled>
      <div className={styles.block}>
        {invalidFiles.length > 0 && (
          <Callout intent="attention">
            {`${pluralize({ count: invalidFiles.length, plural: 'files', singular: 'file' })} in the log didn't validate, so ${invalidFiles.length === 1 ? "it isn't" : "they aren't"} charted: ${invalidFiles.map((invalid) => invalid.file).join(', ')}.`}
          </Callout>
        )}
        <dl className={styles.tiles}>
          <StatTile
            detail={
              firstPullRequest
                ? `Since ${formatDate(firstPullRequest.loggedAt)}`
                : 'None yet'
            }
            label="Pull requests logged"
            value={formatCount(pullRequests.length)}
          />
          <StatTile
            detail={`Across ${pluralize({ count: skillCount, plural: 'skills', singular: 'skill' })}`}
            label="Skill runs"
            value={formatCount(runs.length)}
          />
          <StatTile
            detail={`${String(builds.passed)} of ${pluralize({ count: builds.reviewed, plural: '/implement builds', singular: '/implement build' })} reviewed`}
            label="Builds that passed their first review"
            value={formatPercent(
              builds.reviewed === 0 ? null : builds.passed / builds.reviewed,
            )}
          />
          <StatTile
            detail={latestScores
              .map(
                ({ score, workspace }) =>
                  `${String(score.escapeHatches)} in ${toWorkspaceLabel(workspace)}`,
              )
              .join(', ')}
            label="Escape hatches"
            value={formatCount(escapeHatches)}
          />
          <StatTile
            detail={`List price of ${pluralize({ count: measuredRuns.length, plural: 'measured runs', singular: 'measured run' })}`}
            label="Measured cost"
            value={formatCost(measuredCost)}
          />
        </dl>
        <figure className={styles.chart}>
          <figcaption className={styles['chart-title']}>
            Rules met now
          </figcaption>
          <RulesMet scores={latestScores} />
        </figure>
      </div>
    </Unstyled>
  );
};
