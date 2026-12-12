import { writing } from '@portfolio-content/writing';
import { markdownPages } from '@portfolio-markdown/pages';
import { ArticleArchive } from '@portfolio-patterns/ArticleArchive';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (writing D16)
  alternates: { types: { 'text/markdown': '/writing.md' } },
  description: writing.intro.lede,
  title: markdownPages.writing.title,
};

/** Writing: the newest articles, the archive's first page (writing D2). */
export default function Writing() {
  return <ArticleArchive page={1} />;
}
