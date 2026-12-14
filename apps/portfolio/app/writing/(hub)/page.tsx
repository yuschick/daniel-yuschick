import { ArticleArchive } from '@portfolio-patterns/ArticleArchive';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'writing' });

/** Writing: the newest articles, the archive's first page (writing D2). */
export default function Writing() {
  return <ArticleArchive page={1} />;
}
