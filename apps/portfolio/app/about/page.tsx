import { about } from '@portfolio-content/about';
import { markdownPages } from '@portfolio-markdown/pages';
import { AboutIntro } from '@portfolio-patterns/AboutIntro';
import { PageMain } from '@portfolio-patterns/PageMain';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (about D12)
  alternates: { types: { 'text/markdown': '/about.md' } },
  // The registry's title, so the string has one source (about D1)
  title: markdownPages.about.title,
};

/** About: who Daniel is, and the materials people ask for (about, The page). */
export default function About() {
  return (
    <PageMain>
      <AboutIntro about={about} />
    </PageMain>
  );
}
