import { accessibility } from '@portfolio-content/accessibility';
import { markdownPages } from '@portfolio-markdown/pages';
import { PageMain } from '@portfolio-patterns/PageMain';
import { PageProse } from '@portfolio-patterns/PageProse';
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
      <PageProse intro={accessibility} paragraphs={accessibility.body} />
    </PageMain>
  );
}
