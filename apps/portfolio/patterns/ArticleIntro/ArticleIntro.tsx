import { writing } from '@portfolio-content/writing';
import { ArticleMeta } from '@portfolio-patterns/ArticleMeta';
import { Breadcrumbs } from '@portfolio-patterns/Breadcrumbs';
import { KeyPoints } from '@portfolio-patterns/KeyPoints';
import { PageIntro } from '@portfolio-patterns/PageIntro';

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
        <Breadcrumbs
          ancestors={[{ href: '/writing', label: writing.intro.eyebrow }]}
        />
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
