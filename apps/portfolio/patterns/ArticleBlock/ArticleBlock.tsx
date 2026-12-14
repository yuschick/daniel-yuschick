import { languageLabel } from '@portfolio-content/code-languages';
import { ArticleNote } from '@portfolio-patterns/ArticleNote';
import { CodeBlock } from '@portfolio-patterns/CodeBlock';
import { DataTable } from '@portfolio-patterns/DataTable';
import { EmbedBlock } from '@portfolio-patterns/EmbedBlock';
import { Figure } from '@portfolio-patterns/Figure';
import { Quote } from '@portfolio-patterns/Quote';
import { RichList } from '@portfolio-patterns/RichList';
import { RichText } from '@portfolio-patterns/RichText';
import { VideoBlock } from '@portfolio-patterns/VideoBlock';
import { cx } from '@portfolio-utils/cx';

import { Heading, Typography } from '@dy/react';

import styles from './ArticleBlock.module.css';
import type { ArticleBlockProps } from './ArticleBlock.types';
import { OwnWidth } from './OwnWidth';

/** The column beside the contents, or the reading measure once the page stacks (article D8). */
const IMAGE_SIZES =
  '(width >= 90rem) 57rem, (width >= 67rem) calc(100vw - 31rem), (width >= 40.5rem) 37.5rem, 100vw';

/** Three images side by side, or one to a line. */
const GROUP_IMAGE_SIZES =
  '(width >= 90rem) 18rem, (width >= 67rem) 33vw, (width >= 40.5rem) 37.5rem, 100vw';

/** Each heading level's place on the type scale (article D13). */
const HEADINGS = {
  2: { as: 'h2', size: 's' },
  3: { as: 'h3', size: 'xs' },
  4: { as: 'h4', size: '2xs' },
} as const;

/**
 * One block of an article, rendered by its kind. Text keeps the reading
 * measure, and everything else may span the column around it (article D6).
 */
export const ArticleBlock = function ArticleBlock({
  block,
  count,
  id,
  note,
}: ArticleBlockProps) {
  switch (block.kind) {
    case 'code':
      return (
        <CodeBlock
          code={block.code}
          label={`${languageLabel(block)} code ${String(count)}`}
          language={block.language}
        />
      );
    case 'divider':
      return <hr className={styles.divider} />;
    case 'embed':
      return (
        <EmbedBlock
          href={block.href}
          provider={block.provider}
          title={block.title}
        />
      );
    case 'heading':
      return (
        <div
          className={cx(styles.text, styles[`level-${String(block.level)}`])}
        >
          {/* A link to it moves focus here, as well as the page */}
          <Heading
            {...HEADINGS[block.level]}
            id={id}
            intent="strong"
            tabIndex={-1}
          >
            {block.text}
          </Heading>
        </div>
      );
    case 'image':
      return Array.isArray(block.image) ? (
        <div className={cx('grid', styles.images)}>
          {block.image.map((image) => (
            <Figure
              figure={image}
              key={image.src.src}
              sizes={GROUP_IMAGE_SIZES}
            />
          ))}
        </div>
      ) : (
        <OwnWidth media={block.image.src}>
          <Figure figure={block.image} sizes={IMAGE_SIZES} />
        </OwnWidth>
      );
    case 'list':
      return (
        <div className={styles.text}>
          <RichList list={block} />
        </div>
      );
    case 'note':
      if (note === undefined) {
        return null;
      }

      return note.codeCount === undefined ? (
        <ArticleNote change={note.change} date={note.date} />
      ) : (
        <ArticleNote
          change={note.change}
          codeLabel={`${languageLabel(note.change.code)} code ${String(note.codeCount)}`}
          date={note.date}
        />
      );
    case 'paragraph':
      return (
        <div className={styles.text}>
          <Typography size="m">
            <RichText text={block.text} />
          </Typography>
        </div>
      );
    case 'quote':
      return (
        <Quote attribution={block.attribution}>
          {block.paragraphs.map((paragraph) => (
            <p key={JSON.stringify(paragraph)}>
              <RichText text={paragraph} />
            </p>
          ))}
        </Quote>
      );
    case 'table':
      return (
        <DataTable
          columns={block.head.map((cell) => (
            <RichText key={JSON.stringify(cell)} text={cell} />
          ))}
          label={block.label}
          rows={block.rows.map((row) =>
            row.map((cell) => (
              <RichText key={JSON.stringify(cell)} text={cell} />
            )),
          )}
        />
      );
    case 'video':
      return (
        <OwnWidth media={block.poster}>
          <VideoBlock
            caption={block.caption}
            description={block.description}
            poster={block.poster}
            src={block.src}
          />
        </OwnWidth>
      );
  }
};
