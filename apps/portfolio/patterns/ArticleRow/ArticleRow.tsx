import { tagLabels } from '@portfolio-content/articles';
import { labels } from '@portfolio-content/home';
import { readingTime, writingLabels } from '@portfolio-content/writing';
import { Badge } from '@portfolio-patterns/Badge';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { Anchor, Heading, Typography } from '@dy/react';

import styles from './ArticleRow.module.css';
import type { ArticleRowProps } from './ArticleRow.types';

/**
 * One article in the archive: its date and reading time, its publication, its
 * title, which links to the article here, and its original (writing D9). It
 * renders its own `<li>`, so the list announces the count.
 *
 * The tags sit under the meta column, or after the summary once the row's
 * container is too narrow for both columns (D10, D18).
 */
export const ArticleRow = function ArticleRow({ article }: ArticleRowProps) {
  const { date, href, publication, slug, summary, tags, title } = article;

  return (
    <li className={styles['article-row']}>
      <article aria-labelledby={slug} className={styles.row}>
        <div className={styles.meta}>
          <Typography as="time" dateTime={date} intent="subtle" size="s">
            {formatDate({ iso: date, style: 'numeric' })}
          </Typography>
          <span aria-hidden="true" className={styles.separator}>
            <Typography as="span" intent="subtle" size="s">
              ·
            </Typography>
          </span>
          <Typography as="span" intent="subtle" size="s">
            {readingTime(article)}
          </Typography>
        </div>
        <div className={cx('stack', styles.text)}>
          {publication && (
            <Typography
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              {publication.name}
            </Typography>
          )}
          {/* The heading is in the link, as Heading's children are text (heading D4) */}
          <Link className={styles.title} href={href}>
            <Heading as="h3" id={slug} intent="strong" size="s">
              {title}
            </Heading>
          </Link>
          <Typography size="m">{summary}</Typography>
        </div>
        <ul
          aria-label={writingLabels.topics}
          className={cx('cluster', styles.tags)}
          role="list"
        >
          {tagLabels({ tags }).map((tag) => (
            <li key={tag}>
              <Badge>{tag}</Badge>
            </li>
          ))}
        </ul>
        {/* In a block, so the link is inline and its padding, which focus removes, takes no space */}
        {publication && (
          <div className={styles.original}>
            <Anchor
              aria-label={linkName({
                context: title,
                label: `${labels.readOn} ${publication.name}`,
              })}
              as={Link}
              href={publication.href}
              iconTrailing={linkIcon({ href: publication.href })}
              intent="subtle"
              variant="inline"
            >
              {`${labels.readOn} ${publication.name}`}
            </Anchor>
          </div>
        )}
      </article>
    </li>
  );
};
