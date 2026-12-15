import { Badge, ScrollRegion, Table } from '@dy/react';

import {
  formatCompact,
  formatCost,
  formatDateTime,
  formatDuration,
  formatPercent,
  formatTime,
  pluralize,
} from './format';
import styles from './metrics.module.css';
import type { SkillRun } from './metrics.types';

/** `skip-toc` is Storybook's own class for headings "On this page" leaves out. */
const SUBHEADING_CLASS_NAME = [styles.subheading, 'skip-toc'].join(' ');

export interface RunDetailProps {
  run: SkillRun;
}

function toVerdictIntent(verdict: string) {
  if (verdict === 'PASS') {
    return 'positive';
  }
  return verdict === 'FAIL' ? 'negative' : 'notice';
}

/** The records write verdicts in capitals; the page doesn't (A11Y-15). */
function toSentenceCase(verdict: string) {
  return `${verdict.slice(0, 1)}${verdict.slice(1).toLowerCase()}`;
}

function describeUsage(usage: NonNullable<SkillRun['usage']>) {
  return [
    formatDuration(usage.seconds),
    pluralize({ count: usage.turns, plural: 'turns', singular: 'turn' }),
    `${formatCompact(usage.tokens)} tokens`,
    `${formatCost(usage.listCostUSD)} list price`,
  ].join(', ');
}

/**
 * Everything recorded about one run: its gate runs, every review round with
 * the rows it flagged, and each prompt and denial its hooks gave, with why.
 */
export const RunDetail = function RunDetail({ run }: RunDetailProps) {
  return (
    <div className={styles.run}>
      <dl className={styles.facts}>
        {run.branch !== null && (
          <div className={styles.fact}>
            <dt className={styles.term}>Branch</dt>
            <dd className={styles.value}>
              <code className={styles.code}>{run.branch}</code>
            </dd>
          </div>
        )}
        <div className={styles.fact}>
          <dt className={styles.term}>Started</dt>
          <dd className={styles.value}>{formatDateTime(run.startedAt)}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Measured</dt>
          <dd className={styles.value}>
            {run.usage ? describeUsage(run.usage) : 'Not recorded yet'}
          </dd>
        </div>
        {run.prompts !== null && (
          <div className={styles.fact}>
            <dt className={styles.term}>Hooks</dt>
            <dd className={styles.value}>
              {`${pluralize({ count: run.prompts, plural: 'prompts', singular: 'prompt' })}, ${pluralize({ count: run.denials ?? 0, plural: 'denials', singular: 'denial' })}`}
            </dd>
          </div>
        )}
      </dl>

      {run.gateRuns.length > 0 && (
        <section className={styles.part}>
          <h3 className={SUBHEADING_CLASS_NAME}>Gate runs</h3>
          <ScrollRegion aria-label="Gate runs">
            <Table aria-label="Gate runs">
              <Table.Head>
                <Table.Row>
                  <Table.ColumnHeader>Run</Table.ColumnHeader>
                  <Table.ColumnHeader>Time</Table.ColumnHeader>
                  <Table.ColumnHeader>Result</Table.ColumnHeader>
                  <Table.ColumnHeader>Rules met</Table.ColumnHeader>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {run.gateRuns.map((gateRun, index) => (
                  <Table.Row key={gateRun.at}>
                    <Table.RowHeader>{String(index + 1)}</Table.RowHeader>
                    <Table.Cell>{formatTime(gateRun.at)}</Table.Cell>
                    <Table.Cell>
                      {gateRun.passed ? (
                        <Badge intent="positive">Passed</Badge>
                      ) : (
                        <span className={styles.result}>
                          <Badge intent="negative">Failed</Badge>{' '}
                          {gateRun.failedGates.join(', ')}
                        </span>
                      )}
                    </Table.Cell>
                    <Table.Cell>{formatPercent(gateRun.rate)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </ScrollRegion>
        </section>
      )}

      {run.reviewRounds.length > 0 && (
        <section className={styles.part}>
          <h3 className={SUBHEADING_CLASS_NAME}>Review rounds</h3>
          <ScrollRegion aria-label="Review rounds">
            <Table aria-label="Review rounds">
              <Table.Head>
                <Table.Row>
                  <Table.ColumnHeader>Round</Table.ColumnHeader>
                  <Table.ColumnHeader>Verdict</Table.ColumnHeader>
                  <Table.ColumnHeader>Flagged</Table.ColumnHeader>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {run.reviewRounds.map((round) => (
                  <Table.Row key={round.round}>
                    <Table.RowHeader>{String(round.round)}</Table.RowHeader>
                    <Table.Cell>
                      <Badge intent={toVerdictIntent(round.verdict)}>
                        {toSentenceCase(round.verdict)}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      {round.flagged.length === 0 &&
                        round.findings === null &&
                        '–'}
                      {round.findings !== null && (
                        <p className={styles.value}>{round.findings}</p>
                      )}
                      {round.flagged.length > 0 && (
                        <ul className={styles.flagged}>
                          {round.flagged.map((row) => (
                            <li key={row.id}>
                              <code className={styles.code}>{row.id}</code>{' '}
                              {row.section}
                              {row.rules.length > 0 &&
                                ` (${row.rules.join(', ')})`}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </ScrollRegion>
        </section>
      )}

      {run.hookEvents.length > 0 && (
        <section className={styles.part}>
          <h3 className={SUBHEADING_CLASS_NAME}>Prompts and denials</h3>
          <ScrollRegion aria-label="Prompts and denials">
            <Table aria-label="Prompts and denials">
              <Table.Head>
                <Table.Row>
                  <Table.ColumnHeader>Time</Table.ColumnHeader>
                  <Table.ColumnHeader>Hook</Table.ColumnHeader>
                  <Table.ColumnHeader>Tool</Table.ColumnHeader>
                  <Table.ColumnHeader>Why</Table.ColumnHeader>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {run.hookEvents.map((hookEvent) => (
                  <Table.Row key={`${hookEvent.at}-${hookEvent.decision}`}>
                    <Table.RowHeader>
                      {formatTime(hookEvent.at)}
                    </Table.RowHeader>
                    <Table.Cell>
                      {hookEvent.decision === 'deny' ? 'Denied' : 'Asked'}
                    </Table.Cell>
                    <Table.Cell>{hookEvent.tool}</Table.Cell>
                    <Table.Cell>{hookEvent.reason}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </ScrollRegion>
        </section>
      )}
    </div>
  );
};
