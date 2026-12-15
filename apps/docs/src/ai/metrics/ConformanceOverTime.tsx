import { Unstyled } from '@storybook/addon-docs/blocks';
import { useState } from 'react';
import { metrics } from 'virtual:dy-metrics';

import { Disclosure, ScrollRegion, Select, Table } from '@dy/react';

import type { ChartPoint } from './chart';
import { formatCount, formatDateTime, formatPercent } from './format';
import styles from './metrics.module.css';
import type { WorkspaceScore } from './metrics.types';
import { TrendChart } from './TrendChart';
import { toWorkspaceLabel } from './workspaces';

function toPoints({
  measure,
  workspace,
}: {
  measure: (score: WorkspaceScore) => number | null;
  workspace: string;
}): ChartPoint[] {
  return metrics.pullRequests.flatMap((pullRequest) => {
    const score = pullRequest.workspaces[workspace];
    const value = score ? measure(score) : null;
    return value === null
      ? []
      : [
          {
            at: pullRequest.loggedAt,
            detail: pullRequest.branch,
            order: pullRequest.order,
            value,
          },
        ];
  });
}

/**
 * Each measure the scorer keeps, over every pull request, for one workspace at
 * a time: three charts of one series each, rather than three colors on one.
 */
export const ConformanceOverTime = function ConformanceOverTime() {
  const [workspace, setWorkspace] = useState(metrics.workspaces[0] ?? '');
  const label = toWorkspaceLabel(workspace);

  const rulesMet = toPoints({
    measure: (score) => score.conformanceRate,
    workspace,
  });
  const escapeHatches = toPoints({
    measure: (score) => score.escapeHatches,
    workspace,
  });
  const adoption = toPoints({
    measure: (score) => score.adoptionRate,
    workspace,
  });
  const scoredPullRequests = metrics.pullRequests.filter(
    (pullRequest) => pullRequest.workspaces[workspace] !== undefined,
  );

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setWorkspace(event.target.value);
  };

  return (
    <Unstyled>
      <div className={styles.block}>
        <div className={styles.filters}>
          <Select
            label="Workspace"
            options={metrics.workspaces.map((name) => ({
              label: toWorkspaceLabel(name),
              value: name,
            }))}
            value={workspace}
            onChange={handleChange}
          />
        </div>
        <TrendChart
          description={`The share of applicable rules ${label} met as each pull request was logged.`}
          formatValue={formatPercent}
          points={rulesMet}
          title={`Rules met in ${label}`}
          valueDomain={[0, 1]}
          valueLabel="rules met"
        />
        <TrendChart
          description={`Lint and type suppressions in ${label} as each pull request was logged.`}
          formatValue={formatCount}
          points={escapeHatches}
          title={`Escape hatches in ${label}`}
          valueLabel="escape hatches"
        />
        {adoption.length > 0 ? (
          <TrendChart
            description={`The share of elements in ${label} rendered by @dy/react as each pull request was logged.`}
            formatValue={formatPercent}
            points={adoption}
            title={`Adoption in ${label}`}
            valueDomain={[0, 1]}
            valueLabel="adoption"
          />
        ) : (
          <p className={styles.note}>
            {`Adoption isn't measured in ${label}: it counts how much of an app @dy/react renders.`}
          </p>
        )}
        <Disclosure summaryText={`Every pull request for ${label}, as a table`}>
          <ScrollRegion aria-label={`Scores for ${label}`}>
            <Table aria-label={`Scores for ${label}, by pull request`}>
              <Table.Head>
                <Table.Row>
                  <Table.ColumnHeader>Pull request</Table.ColumnHeader>
                  <Table.ColumnHeader>Logged</Table.ColumnHeader>
                  <Table.ColumnHeader>Rules met</Table.ColumnHeader>
                  <Table.ColumnHeader>Escape hatches</Table.ColumnHeader>
                  <Table.ColumnHeader>Adoption</Table.ColumnHeader>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {[...scoredPullRequests].reverse().map((pullRequest) => {
                  const score = pullRequest.workspaces[workspace];
                  return (
                    <Table.Row key={pullRequest.order}>
                      <Table.RowHeader>
                        <code className={styles.code}>
                          {pullRequest.branch}
                        </code>
                      </Table.RowHeader>
                      <Table.Cell>
                        {formatDateTime(pullRequest.loggedAt)}
                      </Table.Cell>
                      <Table.Cell>
                        {score
                          ? `${formatPercent(score.conformanceRate)} (${String(score.rulesPassed)} of ${String(score.rulesApplicable)})`
                          : '–'}
                      </Table.Cell>
                      <Table.Cell>
                        {score ? formatCount(score.escapeHatches) : '–'}
                      </Table.Cell>
                      <Table.Cell>
                        {formatPercent(score?.adoptionRate ?? null)}
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table>
          </ScrollRegion>
        </Disclosure>
      </div>
    </Unstyled>
  );
};
