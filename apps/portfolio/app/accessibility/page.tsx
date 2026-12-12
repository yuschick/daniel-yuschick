import { accessibility } from '@portfolio-content/accessibility';
import { markdownPages } from '@portfolio-markdown/pages';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Prose } from '@portfolio-patterns/Prose';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (D9)
  alternates: { types: { 'text/markdown': '/accessibility.md' } },
  // The registry's title, so the string has one source (D1)
  title: markdownPages.accessibility.title,
};

/**
 * Accessibility: why it matters to Daniel, how this site holds itself to it,
 * and how to tell him when something gets in the way (accessibility, The page).
 */
export default function Accessibility() {
  return (
    <PageMain>
      <PageLayout mainSize="prose">
        <PageIntro intro={accessibility}>
          <Prose paragraphs={accessibility.body} />
        </PageIntro>
      </PageLayout>
    </PageMain>
  );
}
