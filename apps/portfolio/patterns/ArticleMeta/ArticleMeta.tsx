import { tagLabels } from '@portfolio-content/articles';
import { labels } from '@portfolio-content/home';
import { readingTime, writingLabels } from '@portfolio-content/writing';
import { Badge } from '@portfolio-patterns/Badge';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { formatDate } from '@portfolio-utils/formatDate';

import { Anchor, Typography } from '@dy/react';

import styles from './ArticleMeta.module.css';
import type { ArticleMetaProps } from './ArticleMeta.types';

/**
 * An article's date, reading time, topics and, when it first ran somewhere
 * else, a link to the original (article, ArticleMeta).
 */
export const ArticleMeta = function ArticleMeta({ article }: ArticleMetaProps) {
  const { date, publication, tags } = article;

  return (
    <div className={styles.frame}>
      <div className={styles['article-meta']}>
        <div className={cx('cluster', styles.facts)}>
          <Typography as="time" dateTime={date} intent="subtle" size="m">
            {formatDate({ iso: date, style: 'numeric' })}
          </Typography>
          <Typography aria-hidden="true" as="span" intent="subtle" size="m">
            ·
          </Typography>
          <Typography as="span" intent="subtle" size="m">
            {readingTime(article)}
          </Typography>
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
          <div>
            <Anchor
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
      </div>
    </div>
  );
};
