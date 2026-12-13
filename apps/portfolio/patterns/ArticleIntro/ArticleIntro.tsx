import { articlePage } from '@portfolio-content/article-page';
import { getContents } from '@portfolio-content/articles';
import { labels } from '@portfolio-content/home';
import { writing } from '@portfolio-content/writing';
import { ArticleMeta } from '@portfolio-patterns/ArticleMeta';
import { Breadcrumbs } from '@portfolio-patterns/Breadcrumbs';
import { BulletList } from '@portfolio-patterns/BulletList';
import { Contents } from '@portfolio-patterns/Contents';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { cx } from '@portfolio-utils/cx';

import styles from './ArticleIntro.module.css';
import type { ArticleIntroProps } from './ArticleIntro.types';
import { ArticleTools } from './ArticleTools';

/**
 * An article's first band: its title, its facts and its TL;DR, beside its
 * contents and tools. Once the layout stacks, the contents are a closed
 * disclosure. Both are rendered and CSS shows one, so the other isn't in the
 * accessibility tree either (article D9). An article with too few sections
 * has no contents, and its tools follow the TL;DR (D4, D24).
 */
export const ArticleIntro = function ArticleIntro({
  article,
}: ArticleIntroProps) {
  const { body, keyPoints, summary, title } = article;
  const items = getContents({ body });
  const { id, title: contentsTitle } = articlePage.contents;
  const tools = <ArticleTools article={article} />;

  const intro = (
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
          <Disclosure summary={labels.keyPoints}>
            <BulletList items={keyPoints} />
          </Disclosure>
        </div>
      )}
      {items.length === 0 && tools}
    </PageIntro>
  );

  if (items.length === 0) {
    return <PageLayout mainSize="fill">{intro}</PageLayout>;
  }

  return (
    <PageLayout
      aside={
        <>
          <div className={styles.row} data-contents-aside="">
            <PageAside id={id} size="s" title={contentsTitle}>
              <Contents items={items} />
              <div className={styles.tools}>{tools}</div>
            </PageAside>
          </div>
          <div className={cx('stack', styles.stacked)}>
            <Disclosure summary={contentsTitle}>
              <Contents items={items} />
            </Disclosure>
            {tools}
          </div>
        </>
      }
      asideSize="s"
      isAsideOverflowing
      mainSize="fill"
    >
      {intro}
    </PageLayout>
  );
};
