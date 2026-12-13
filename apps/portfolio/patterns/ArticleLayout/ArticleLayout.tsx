import { articlePage } from '@portfolio-content/article-page';
import { getContents } from '@portfolio-content/articles';
import { ArticleBody } from '@portfolio-patterns/ArticleBody';
import { ArticleIntro } from '@portfolio-patterns/ArticleIntro';
import { Contents } from '@portfolio-patterns/Contents';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageLayout } from '@portfolio-patterns/PageLayout';

import styles from './ArticleLayout.module.css';
import type { ArticleLayoutProps } from './ArticleLayout.types';
import { ArticleTools } from './ArticleTools';

/**
 * The intro and the article, beside a sticky aside with the contents and the
 * tools (article D9, D10). Once the aside no longer fits it goes, and the
 * tools follow the TL;DR instead: both sets are rendered and CSS shows one,
 * so the other isn't in the accessibility tree either (D24). An article with
 * too few sections has no contents, and so no aside (D4).
 */
export const ArticleLayout = function ArticleLayout({
  article,
  children,
}: ArticleLayoutProps) {
  const items = getContents({ body: article.body });
  const { id, title } = articlePage.contents;
  const body = <ArticleBody article={article}>{children}</ArticleBody>;
  const tools = <ArticleTools article={article} />;

  if (items.length === 0) {
    return (
      <PageLayout leadsSection mainSize="fill">
        <ArticleIntro article={article}>{tools}</ArticleIntro>
        {body}
      </PageLayout>
    );
  }

  return (
    <PageLayout
      aside={
        <PageAside id={id} isSticky size="s" title={title}>
          <Contents items={items} />
          <div className={styles['tools-aside']}>{tools}</div>
        </PageAside>
      }
      asideSize="s"
      body={body}
      leadsSection
      mainSize="fill"
    >
      <ArticleIntro article={article}>
        <div className={styles['tools-stacked']}>{tools}</div>
      </ArticleIntro>
    </PageLayout>
  );
};
