import { articlePage } from '@portfolio-content/article-page';
import type { ArticleText } from '@portfolio-content/articles';
import { languageLabel } from '@portfolio-content/code-languages';
import { RichText } from '@portfolio-patterns/RichText';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';
import { highlightCode } from '@portfolio-utils/highlightCode';

import { Callout, CodeBlock, Typography } from '@dy/react';

import styles from './ArticleNote.module.css';
import type { ArticleNoteProps } from './ArticleNote.types';

/**
 * One change of an update, before the passage it's about: a group named by
 * its title, which isn't a heading, so the article's outline stays its own.
 * Its code follows the Callout, whose colors aren't checked for code
 * (article D28, D29).
 */
export const ArticleNote = function ArticleNote(props: ArticleNoteProps) {
  const {
    change: { id, sources, text, title },
    date,
  } = props;
  const titleId = `note-${id}`;
  const sourceLinks = sources.flatMap(({ href, label }, index): ArticleText => [
    ...(index === 0
      ? []
      : [{ kind: 'text', text: ', ' } satisfies ArticleText[number]]),
    { href, kind: 'link', label },
  ]);

  return (
    <div
      aria-labelledby={titleId}
      className={cx('stack', styles.note)}
      role="group"
    >
      <div className={styles.callout}>
        <Callout intent="notice">
          <Typography id={titleId} weight="strong">
            {title}
          </Typography>
          <Typography>
            {articlePage.update.updated}{' '}
            <time dateTime={date}>
              {formatDate({ iso: date, style: 'medium' })}
            </time>
          </Typography>
          {text.map((paragraph) => (
            <Typography key={JSON.stringify(paragraph)}>
              <RichText text={paragraph} />
            </Typography>
          ))}
          {sourceLinks.length > 0 && (
            <Typography>
              <RichText
                text={[
                  { kind: 'text', text: `${articlePage.update.sources}: ` },
                  ...sourceLinks,
                ]}
              />
            </Typography>
          )}
        </Callout>
      </div>
      {props.codeAriaLabel !== undefined && (
        <CodeBlock
          aria-label={props.codeAriaLabel}
          code={props.change.code.code}
          languageText={languageLabel(props.change.code)}
          lines={highlightCode(props.change.code)}
        />
      )}
    </div>
  );
};
