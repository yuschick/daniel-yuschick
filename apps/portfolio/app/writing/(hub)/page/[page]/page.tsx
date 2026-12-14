import { ARTICLES_PAGE_COUNT } from '@portfolio-content/writing';
import { markdownPages } from '@portfolio-markdown/pages';
import { ArticleArchive } from '@portfolio-patterns/ArticleArchive';
import { pageMetadata } from '@portfolio-utils/pageMetadata';
import type { Metadata } from 'next';

/** Any page the archive doesn't have is a 404, and so is 1, which is `/writing` (writing D2). */
export const dynamicParams = false;

interface WritingPageProps {
  params: Promise<{ page: string }>;
}

/**
 * Lists every page after the first, so each is prerendered.
 *
 * @returns One `page` per page, from 2.
 */
export function generateStaticParams(): { page: string }[] {
  return Array.from({ length: ARTICLES_PAGE_COUNT - 1 }, (_page, index) => ({
    page: String(index + 2),
  }));
}

/**
 * The title says which page it is, and each is its own canonical URL (writing D7). The twin holds every article,
 * so each page shares it (D16).
 *
 * @returns The page's metadata.
 */
export async function generateMetadata({
  params,
}: WritingPageProps): Promise<Metadata> {
  const { page } = await params;

  const writing = pageMetadata({ slug: 'writing' });

  return {
    ...writing,
    alternates: { ...writing.alternates, canonical: `/writing/page/${page}` },
    title: `${markdownPages.writing.title}, page ${page}`,
  };
}

/** One of the archive's later pages. */
export default async function WritingPage({ params }: WritingPageProps) {
  const { page } = await params;

  return <ArticleArchive page={Number(page)} />;
}
