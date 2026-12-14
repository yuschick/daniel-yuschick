import { writing } from '@portfolio-content/writing';
import { ArticleMeta } from '@portfolio-patterns/ArticleMeta';
import { KeyPoints } from '@portfolio-patterns/KeyPoints';
import { Link } from '@portfolio-patterns/Link';
import { PageIntro } from '@portfolio-patterns/PageIntro';

import { Breadcrumbs } from '@dy/react';

import styles from './ArticleIntro.module.css';
import type { ArticleIntroProps } from './ArticleIntro.types';

/** An article's title, its facts and its TL;DR, when it has one (article D4). */
export const ArticleIntro = function ArticleIntro({
  article,
  children,
}: ArticleIntroProps) {
  const { keyPoints, summary, title } = article;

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
      {keyPoints && (
        <div className={styles['key-points']}>
          <KeyPoints items={keyPoints} />
        </div>
      )}
      {children}
    </PageIntro>
  );
};
