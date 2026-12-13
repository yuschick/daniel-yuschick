import {
  articleCanonicalUrl,
  articlePage,
  articleStructuredData,
} from '@portfolio-content/article-page';
import {
  ARTICLE_SLUGS,
  type ArticleSlug,
  getAdjacentArticles,
  getArticle,
} from '@portfolio-content/articles';
import {
  BUILD_DATE,
  getLatestRecording,
  talks,
} from '@portfolio-content/events';
import { markdownPages } from '@portfolio-markdown/pages';
import { ArticleBody } from '@portfolio-patterns/ArticleBody';
import { ArticleIntro } from '@portfolio-patterns/ArticleIntro';
import { ArticlePager } from '@portfolio-patterns/ArticlePager';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Section } from '@portfolio-patterns/Section';
import { TalkFeature } from '@portfolio-patterns/TalkFeature';
import type { Metadata } from 'next';

/** Any slug without a file is a 404, so `params.slug` is always a known one. */
export const dynamicParams = false;

interface ArticlePageProps {
  params: Promise<{ slug: ArticleSlug }>;
}

/**
 * Lists every article, so each page is prerendered.
 *
 * @returns One `slug` per article.
 */
export function generateStaticParams(): { slug: ArticleSlug }[] {
  return ARTICLE_SLUGS.map((slug) => ({ slug }));
}

/**
 * The page's title, its description, its one canonical URL and its Markdown
 * twin (article D3, D25).
 *
 * @returns The page's metadata.
 */
export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle({ slug });

  return {
    alternates: {
      canonical: articleCanonicalUrl({ article }),
      types: { 'text/markdown': `${article.href}.md` },
    },
    description: article.summary,
    // The registry's title, so the string has one source
    title: markdownPages[`writing/${slug}`].title,
  };
}

/**
 * An article in full, then the talk it belongs to when there's a recording,
 * a way to pitch a topic, and the articles either side of it (article).
 */
export default async function Article({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticle({ slug });
  const { relatedTalk } = article;
  const recording =
    relatedTalk === undefined
      ? undefined
      : getLatestRecording({ now: BUILD_DATE, talkId: relatedTalk });

  return (
    <PageMain>
      <script
        // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml, @typescript-eslint/naming-convention -- JSON-LD has no other form, `__html` is React's name, and articleStructuredData escapes `<`; TODO: drop it if React gets a safe way to write JSON
        dangerouslySetInnerHTML={{ __html: articleStructuredData({ article }) }}
        type="application/ld+json"
      />
      <ArticleIntro article={article} />
      <ArticleBody article={article} leadsSection={recording === undefined} />
      {recording && (
        <TalkFeature appearance={recording} talk={talks[recording.talkId]} />
      )}
      <Section {...articlePage.commission}>
        <ArticlePager {...getAdjacentArticles({ slug })} />
      </Section>
    </PageMain>
  );
}
