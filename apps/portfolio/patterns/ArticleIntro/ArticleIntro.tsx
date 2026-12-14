import { getLatestUpdate } from '@portfolio-content/articles';
import { labels } from '@portfolio-content/home';
import { writing } from '@portfolio-content/writing';
import { ArticleMeta } from '@portfolio-patterns/ArticleMeta';
import { Breadcrumbs } from '@portfolio-patterns/Breadcrumbs';
import { BulletList } from '@portfolio-patterns/BulletList';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { UpdateCallout } from '@portfolio-patterns/UpdateCallout';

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
        <Breadcrumbs
          ancestors={[{ href: '/writing', label: writing.intro.eyebrow }]}
        />
      }
      intro={{ lede: summary, title }}
      titleSize="fill"
    >
      <ArticleMeta article={article} />
      {update && <UpdateCallout publication={publication} update={update} />}
      {keyPoints && (
        <div className={styles['key-points']}>
          <Disclosure summary={labels.keyPoints}>
            <BulletList items={keyPoints} />
          </Disclosure>
        </div>
      )}
      {children}
    </PageIntro>
  );
};
