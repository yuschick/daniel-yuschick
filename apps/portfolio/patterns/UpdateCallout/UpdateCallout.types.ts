import type {
  ArticlePublication,
  ArticleUpdate,
} from '@portfolio-content/articles';

export interface UpdateCalloutProps {
  /** Where the article first ran, whose original doesn't have the update. */
  publication?: ArticlePublication;
  /** The article's latest update. */
  update: ArticleUpdate;
}
