import { languageLabel } from '@portfolio-content/code-languages';
import { CopyButton } from '@portfolio-patterns/CopyButton';
import { ScrollRegion } from '@portfolio-patterns/ScrollRegion';
import { Fragment } from 'react';

import { Typography } from '@dy/react';

import styles from './CodeBlock.module.css';
import type { CodeBlockProps } from './CodeBlock.types';
import { highlightCode } from './highlightCode';
import { keyTokens } from './keyTokens';

/**
 * A block of code with its language and a copy button (article D15 to D18). A
 * Server Component: it highlights while the page is built, so the browser
 * gets colored text and no highlighter. Long lines scroll inside the block.
 */
export const CodeBlock = function CodeBlock({
  code,
  label,
  language,
}: CodeBlockProps) {
  const lines = keyTokens({ lines: highlightCode({ code, language }) });

  return (
    <figure aria-label={label} className={styles['code-block']}>
      <div className={styles.header}>
        <Typography as="span" size="s" weight="strong">
          {languageLabel({ language })}
        </Typography>
        <CopyButton context={label} label="Copy" text={code} variant="ghost" />
      </div>
      <ScrollRegion label={label}>
        {/* Never translated, and one text node per line break, so a selection copies it as written */}
        <pre className={styles.code} translate="no">
          <code>
            {lines.map((line, index) => (
              <Fragment key={line.key}>
                {index > 0 && '\n'}
                {line.tokens.map(({ key, role, text }) =>
                  role === 'plain' ? (
                    text
                  ) : (
                    <span className={styles[`role-${role}`]} key={key}>
                      {text}
                    </span>
                  ),
                )}
              </Fragment>
            ))}
          </code>
        </pre>
      </ScrollRegion>
    </figure>
  );
};
