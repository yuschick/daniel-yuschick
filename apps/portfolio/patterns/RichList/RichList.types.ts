import type { ArticleList } from '@portfolio-content/articles';

export interface RichListProps {
  list: Pick<ArticleList, 'items' | 'ordered'>;
}
