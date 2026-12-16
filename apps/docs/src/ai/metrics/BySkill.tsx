import { Unstyled } from '@storybook/addon-docs/blocks';
import { metrics } from 'virtual:dy-metrics';

import { ScrollRegion, Table } from '@dy/react';

import { DocsLink } from './DocsLink';
import {
  formatCompact,
  formatCost,
  formatCount,
  formatDuration,
  formatPercent,
  median,
} from './format';
import styles from './metrics.module.css';
import type { SkillRun } from './metrics.types';
import { findSkillPage, orderSkills, toCommand } from './skills';

function sumOf(values: (number | null)[]) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function summarizeSkill(runs: SkillRun[]) {
  const reviewed = runs.filter((run) => run.reviewRounds.length > 0);
  const measured = runs.flatMap((run) => (run.usage ? [run.usage] : []));
  const costs = measured.flatMap((usage) =>
    usage.listCostUSD === null ? [] : [usage.listCostUSD],
  );
  return {
    deniedCalls: sumOf(runs.map((run) => run.denials)),
    failedGateRuns: sumOf(
      runs.map(
        (run) => run.gateRuns.filter((gateRun) => !gateRun.passed).length,
      ),
    ),
    firstPassRate:
      reviewed.length === 0
        ? null
        : reviewed.filter((run) => run.reviewRounds[0]?.verdict === 'PASS')
            .length / reviewed.length,
    gateRuns: sumOf(runs.map((run) => run.gateRuns.length)),
    measured,
    medianCost: median(costs),
    medianRounds: median(reviewed.map((run) => run.reviewRounds.length)),
    medianSeconds: median(measured.map((usage) => usage.seconds)),
    prompts: sumOf(runs.map((run) => run.prompts)),
    reviewed: reviewed.length,
    tokens: sumOf(measured.map((usage) => usage.tokens)),
  };
}

/** Each skill that has run, side by side, with a dash where it records nothing. */
export const BySkill = function BySkill() {
  const skills = orderSkills(metrics.runs.map((run) => run.skill));

  return (
    <Unstyled>
      <div className={styles.block}>
        <ScrollRegion aria-label="Metrics by skill">
          <Table aria-label="Metrics by skill">
            <Table.Head>
              <Table.Row>
                <Table.ColumnHeader>Skill</Table.ColumnHeader>
                <Table.ColumnHeader>Runs</Table.ColumnHeader>
                <Table.ColumnHeader>Passed first review</Table.ColumnHeader>
                <Table.ColumnHeader>Median review rounds</Table.ColumnHeader>
                <Table.ColumnHeader>Failed gate runs</Table.ColumnHeader>
                <Table.ColumnHeader>Prompts</Table.ColumnHeader>
                <Table.ColumnHeader>Denials</Table.ColumnHeader>
                <Table.ColumnHeader>Median time</Table.ColumnHeader>
                <Table.ColumnHeader>Median cost</Table.ColumnHeader>
                <Table.ColumnHeader>Tokens</Table.ColumnHeader>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {skills.map((skill) => {
                const runs = metrics.runs.filter((run) => run.skill === skill);
                const summary = summarizeSkill(runs);
                const page = findSkillPage(skill);
                const hasHooks = runs.some((run) => run.prompts !== null);
                const isMeasured = summary.measured.length > 0;
                return (
                  <Table.Row key={skill}>
                    <Table.RowHeader>
                      {page ? (
                        <DocsLink docsId={page.docsId}>
                          {toCommand(skill)}
                        </DocsLink>
                      ) : (
                        toCommand(skill)
                      )}
                    </Table.RowHeader>
                    <Table.Cell>{formatCount(runs.length)}</Table.Cell>
                    <Table.Cell>
                      {summary.firstPassRate === null
                        ? '–'
                        : `${formatPercent(summary.firstPassRate)} of ${String(summary.reviewed)}`}
                    </Table.Cell>
                    <Table.Cell>
                      {summary.medianRounds === null
                        ? '–'
                        : formatCount(summary.medianRounds)}
                    </Table.Cell>
                    <Table.Cell>
                      {summary.gateRuns === 0
                        ? '–'
                        : `${String(summary.failedGateRuns)} of ${String(summary.gateRuns)}`}
                    </Table.Cell>
                    <Table.Cell>
                      {hasHooks ? formatCount(summary.prompts) : '–'}
                    </Table.Cell>
                    <Table.Cell>
                      {hasHooks ? formatCount(summary.deniedCalls) : '–'}
                    </Table.Cell>
                    {/* Table.Row takes its cells as direct children, so each
                        one is conditional rather than grouped in a Fragment. */}
                    {isMeasured ? null : (
                      <Table.Cell colSpan={3}>Not recorded yet</Table.Cell>
                    )}
                    {isMeasured ? (
                      <Table.Cell>
                        {formatDuration(summary.medianSeconds ?? 0)}
                      </Table.Cell>
                    ) : null}
                    {isMeasured ? (
                      <Table.Cell>{formatCost(summary.medianCost)}</Table.Cell>
                    ) : null}
                    {isMeasured ? (
                      <Table.Cell>{formatCompact(summary.tokens)}</Table.Cell>
                    ) : null}
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </ScrollRegion>
      </div>
    </Unstyled>
  );
};
