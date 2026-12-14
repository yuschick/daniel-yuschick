import { getLatestUpdate } from '@portfolio-content/articles';
import { writing } from '@portfolio-content/writing';
import { ArticleMeta } from '@portfolio-patterns/ArticleMeta';
import { KeyPoints } from '@portfolio-patterns/KeyPoints';
import { Link } from '@portfolio-patterns/Link';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { UpdateCallout } from '@portfolio-patterns/UpdateCallout';

import { Breadcrumbs } from '@dy/react';

import styles from './ArticleIntro.module.css';
import type { ArticleIntroProps } from './ArticleIntro.types';

/**
 * An article's title, its facts, its latest update and its TL;DR, each when
 * it has one (article D4, D27).
 */
export const ArticleIntro = function ArticleIntro({
  article,
  children,
}: ArticleIntroProps) {
  const { keyPoints, publication, summary, title, updates } = article;
  const update = getLatestUpdate({ updates });

  return (
    <PageIntro
      breadcrumbs={
        <Breadcrumbs>
          <Breadcrumbs.Item as={Link} href="/writing">
            {writing.intro.eyebrow}
          </Breadcrumbs.Item>
        </Breadcrumbs>
      }
      intro={{ lede: summary, title }}
      titleSize="fill"
    >
      <ArticleMeta article={article} />
      {update && <UpdateCallout publication={publication} update={update} />}
      {keyPoints && (
        <div className={styles['key-points']}>
          <KeyPoints items={keyPoints} />
        </div>
      )}
      {children}
    </PageIntro>
  );
};
