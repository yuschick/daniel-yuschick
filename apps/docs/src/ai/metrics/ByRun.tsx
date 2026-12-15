import { Unstyled } from '@storybook/addon-docs/blocks';
import { useState } from 'react';
import { metrics } from 'virtual:dy-metrics';

import { Disclosure, Select } from '@dy/react';

import type { ChartPoint } from './chart';
import { formatDate, pluralize } from './format';
import styles from './metrics.module.css';
import { RunChart } from './RunChart';
import { RunDetail } from './RunDetail';
import { orderSkills, toCommand } from './skills';

const EVERY_SKILL = 'every';

const SKILLS = orderSkills(metrics.runs.map((run) => run.skill));

/**
 * Every run, newest first, for one skill or all of them. A skill's review
 * rounds are charted above its runs, so its trend reads before its detail.
 */
export const ByRun = function ByRun() {
  const [skill, setSkill] = useState(
    SKILLS.includes('implement') ? 'implement' : EVERY_SKILL,
  );
  const runs =
    skill === EVERY_SKILL
      ? metrics.runs
      : metrics.runs.filter((run) => run.skill === skill);

  const reviewPoints: ChartPoint[] = runs
    .filter((run) => run.reviewRounds.length > 0)
    .reverse()
    .map((run, index) => ({
      at: run.startedAt,
      detail: run.subject,
      order: index + 1,
      value: run.reviewRounds.length,
    }));

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSkill(event.target.value);
  };

  return (
    <Unstyled>
      <div className={styles.block}>
        <div className={styles.filters}>
          <Select
            label="Skill"
            options={[
              { label: 'Every skill', value: EVERY_SKILL },
              ...SKILLS.map((name) => ({
                label: toCommand(name),
                value: name,
              })),
            ]}
            value={skill}
            onChange={handleChange}
          />
        </div>
        {skill !== EVERY_SKILL && reviewPoints.length > 0 && (
          <RunChart
            description={`How many review rounds each ${toCommand(skill)} run took, oldest first. The runs below hold every round.`}
            points={reviewPoints}
            title={`Review rounds per ${toCommand(skill)} run`}
            valueLabel="review rounds"
          />
        )}
        <p className={styles.note}>
          {`${pluralize({ count: runs.length, plural: 'runs', singular: 'run' })}, newest first.`}
        </p>
        <ol className={styles.runs}>
          {runs.map((run) => (
            <li key={run.id}>
              <Disclosure
                summaryText={`${formatDate(run.startedAt)}: ${toCommand(run.skill)} ${run.subject}. ${run.outcome}`}
              >
                <RunDetail run={run} />
              </Disclosure>
            </li>
          ))}
        </ol>
      </div>
    </Unstyled>
  );
};
