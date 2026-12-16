import { Unstyled } from '@storybook/addon-docs/blocks';

import styles from './blocks.module.css';
import { readWorkflowFile } from './workflowFiles';
import type { WorkflowKind } from './workflowFiles';

export interface WorkflowFactsProps {
  kind: WorkflowKind;
  /** The skill's folder or the agent's file name, such as `spec-reviewer`. */
  name: string;
}

const MODEL_NAMES = new Map([
  ['haiku', 'Haiku'],
  ['opus', 'Opus'],
  ['sonnet', 'Sonnet'],
]);

/**
 * The facts of a skill or an agent, read from its own file: how to run it,
 * the model it runs on, its tools and where its source lives.
 */
export const WorkflowFacts = function WorkflowFacts({
  kind,
  name,
}: WorkflowFactsProps) {
  const file = readWorkflowFile({ kind, name });
  const modelName = file.model
    ? (MODEL_NAMES.get(file.model) ?? file.model)
    : 'The session’s';
  const modelText = file.effort
    ? `${modelName}, ${file.effort} effort`
    : modelName;

  return (
    <Unstyled>
      <dl className={styles.facts}>
        {kind === 'skill' && (
          <div className={styles.fact}>
            <dt className={styles.term}>Run it</dt>
            <dd className={styles.value}>
              <code className={styles.code}>
                /{file.name}
                {file.argumentHint ? ` ${file.argumentHint}` : ''}
              </code>
            </dd>
          </div>
        )}
        {file.tools && (
          <div className={styles.fact}>
            <dt className={styles.term}>Tools</dt>
            <dd className={styles.value}>{file.tools}</dd>
          </div>
        )}
        <div className={styles.fact}>
          <dt className={styles.term}>Model</dt>
          <dd className={styles.value}>{modelText}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Source</dt>
          <dd className={styles.value}>
            <a
              className={styles.link}
              href={file.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {kind === 'skill' ? 'SKILL.md' : `${file.name}.md`} on GitHub
              <span className={styles['visually-hidden']}>
                {' '}
                (opens in a new tab)
              </span>
            </a>
          </dd>
        </div>
      </dl>
    </Unstyled>
  );
};
