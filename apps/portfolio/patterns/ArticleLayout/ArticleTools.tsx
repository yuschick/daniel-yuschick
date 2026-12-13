import { articlePage, articleUrl } from '@portfolio-content/article-page';
import { CopyButton } from '@portfolio-patterns/CopyButton';
import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { NewspaperIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import type { ArticleToolsProps } from './ArticleLayout.types';
import styles from './ArticleTools.module.css';

/** "Copy link" and the page's Markdown twin (article D24). */
export const ArticleTools = function ArticleTools({
  article,
}: ArticleToolsProps) {
  return (
    <div className={cx('cluster', styles['article-tools'])}>
      <CopyButton
        label={articlePage.tools.copyLink}
        text={articleUrl({ article })}
        variant="ghost"
      />
      <Anchor
        as={Link}
        href={`${article.href}.md`}
        iconLeading={NewspaperIcon}
        intent="strong"
        size="s"
        variant="ghost"
      >
        {articlePage.tools.markdown}
      </Anchor>
    </div>
  );
};
