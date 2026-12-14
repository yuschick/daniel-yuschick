import { placeBlocks } from '@portfolio-content/articles';
import { ArticleBlock } from '@portfolio-patterns/ArticleBlock';
import { cx } from '@portfolio-utils/cx';

import styles from './ArticleBody.module.css';
import type { ArticleBodyProps } from './ArticleBody.types';

/**
 * The article itself, every block in its file's order, then what belongs
 * with it, in the one column (article D6, D22).
 */
export const ArticleBody = function ArticleBody({
  article: { body, title, updates },
  children,
}: ArticleBodyProps) {
  return (
    <div className={cx('stack', styles.frame)}>
      <article aria-label={title} className={cx('stack', styles.article)}>
        {placeBlocks({ body, updates }).map((placedBlock) => (
          <ArticleBlock {...placedBlock} key={placedBlock.id} />
        ))}
      </article>
      {children}
    </div>
  );
};
