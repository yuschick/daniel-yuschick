import {
  ARTICLES_PAGE_COUNT,
  articlesPageHref,
  getArticlesPage,
  writing,
  writingLabels,
} from '@portfolio-content/writing';
import { ArticleRow } from '@portfolio-patterns/ArticleRow';
import { Pagination } from '@portfolio-patterns/Pagination';
import { Section } from '@portfolio-patterns/Section';
import { ViewTop } from '@portfolio-patterns/ViewTop';

import type { ArticleArchiveProps } from './ArticleArchive.types';

/**
 * One page of every article, newest first, and the links to the others. The
 * first page and the later ones are separate routes that both render it
 * (writing D2).
 */
export const ArticleArchive = function ArticleArchive({
  page,
}: ArticleArchiveProps) {
  return (
    <>
      <ViewTop />
      <Section {...writing.articles} isFocusTarget>
        <ol role="list">
          {getArticlesPage({ page }).map((article) => (
            <ArticleRow article={article} key={article.slug} />
          ))}
        </ol>
        <Pagination
          currentPage={page}
          getHref={articlesPageHref}
          label={writingLabels.pagination}
          newerLabel={writingLabels.newer}
          olderLabel={writingLabels.older}
          pageCount={ARTICLES_PAGE_COUNT}
        />
      </Section>
    </>
  );
};
