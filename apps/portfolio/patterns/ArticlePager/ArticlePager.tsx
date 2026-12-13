import { articlePage } from '@portfolio-content/article-page';
import { writingLabels } from '@portfolio-content/writing';
import { Link } from '@portfolio-patterns/Link';

import { ArrowLeftIcon, ArrowRightIcon } from '@dy/icons/react';
import { Icon, Typography } from '@dy/react';

import styles from './ArticlePager.module.css';
import type { ArticlePagerProps } from './ArticlePager.types';

/**
 * The articles either side of this one, in the archive's order (article D23).
 * Each is one link, the button look and the title together, so its name says
 * which article it opens. The first and the last article have one, which
 * keeps its side.
 */
export const ArticlePager = function ArticlePager({
  newer,
  older,
}: ArticlePagerProps) {
  return (
    <nav aria-label={articlePage.pager} className={styles.frame}>
      <div className={styles['article-pager']}>
        {newer && (
          <Link className={styles.link} href={newer.href} rel="prev">
            <span className={styles.button}>
              <Icon icon={ArrowLeftIcon} size="s" />
              {writingLabels.newer}
            </span>{' '}
            <Typography as="span" intent="strong" size="m" weight="strong">
              {newer.title}
            </Typography>
          </Link>
        )}
        {older && (
          <Link
            className={styles.link}
            data-direction="older"
            href={older.href}
            rel="next"
          >
            <span className={styles.button}>
              {writingLabels.older}
              <Icon icon={ArrowRightIcon} size="s" />
            </span>{' '}
            <Typography as="span" intent="strong" size="m" weight="strong">
              {older.title}
            </Typography>
          </Link>
        )}
      </div>
    </nav>
  );
};
