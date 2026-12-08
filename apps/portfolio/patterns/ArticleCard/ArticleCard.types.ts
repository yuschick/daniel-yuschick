export interface Article {
  /** An ISO 8601 date (D2). */
  date: string;
  /** The on-site copy, for "Read article". */
  href: string;
  publication: string;
  /** The article on the publication's site, for "Read on {publication}". */
  publicationHref: string;
  summary: string;
  title: string;
}

export interface ArticleCardProps {
  article: Article;
}
