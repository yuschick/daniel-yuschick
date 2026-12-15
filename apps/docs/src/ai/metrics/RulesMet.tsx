import { formatPercent } from './format';
import styles from './metrics.module.css';
import type { WorkspaceScore } from './metrics.types';
import { toWorkspaceLabel } from './workspaces';

export interface RulesMetProps {
  scores: { score: WorkspaceScore; workspace: string }[];
}

/**
 * The rules each workspace meets now, as a meter list: a name, a bar and the
 * figures for each. The figures are the text; the bar only shows their shape.
 */
export const RulesMet = function RulesMet({ scores }: RulesMetProps) {
  return (
    <ul className={styles.meters}>
      {scores.map(({ score, workspace }) => (
        <li className={styles.meter} key={workspace}>
          <span className={styles['meter-name']}>
            {toWorkspaceLabel(workspace)}
          </span>
          <span aria-hidden="true" className={styles['meter-track']}>
            <span
              className={styles['meter-fill']}
              style={{ inlineSize: formatPercent(score.conformanceRate ?? 0) }}
            />
          </span>
          <span className={styles['meter-figure']}>
            {`${String(score.rulesPassed)} of ${String(score.rulesApplicable)} rules, ${formatPercent(score.conformanceRate)}`}
          </span>
        </li>
      ))}
    </ul>
  );
};
