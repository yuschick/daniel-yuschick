import { articlePage } from '@portfolio-content/article-page';
import { getContents, placeBlocks } from '@portfolio-content/articles';
import { ArticleBlock } from '@portfolio-patterns/ArticleBlock';
import { ContentsBar } from '@portfolio-patterns/Contents';
import { cx } from '@portfolio-utils/cx';

import styles from './ArticleBody.module.css';
import type { ArticleBodyProps } from './ArticleBody.types';

/**
 * The article itself, every block in its file's order, with the contents bar
 * that follows it down the page (article D6, D8, D10).
 */
export const ArticleBody = function ArticleBody({
  article: { body, title },
  leadsSection,
}: ArticleBodyProps) {
  const items = getContents({ body });

  return (
    <div
      className={cx('full-bleed', styles['article-body'])}
      data-leads-section={leadsSection ? 'true' : undefined}
    >
      {items.length > 0 && (
        <ContentsBar items={items} label={articlePage.contents.title} />
      )}
      <div className={styles.frame}>
        <article aria-label={title} className={cx('stack', styles.article)}>
          {placeBlocks({ body }).map((placedBlock) => (
            <ArticleBlock {...placedBlock} key={placedBlock.id} />
          ))}
        </article>
      </div>
    </div>
  );
};
