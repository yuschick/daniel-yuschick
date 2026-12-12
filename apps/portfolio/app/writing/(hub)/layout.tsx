import { writing } from '@portfolio-content/writing';
import { PageMain } from '@portfolio-patterns/PageMain';
import { WritingIntro } from '@portfolio-patterns/WritingIntro';
import { WritingNavigation } from '@portfolio-patterns/WritingNavigation';
import type { ReactNode } from 'react';

/**
 * What Writing's views share, so switching between them replaces only the
 * section below the sub-navigation (writing D8). It's a route group, so the
 * article pages at `/writing/<slug>` don't inherit it.
 */
export default function WritingHubLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <PageMain>
      <WritingIntro intro={writing.intro} publishedIn={writing.publishedIn} />
      <WritingNavigation
        {...writing.navigation}
        label={writing.intro.eyebrow}
      />
      {children}
    </PageMain>
  );
}
