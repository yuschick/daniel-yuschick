import { accessibility } from '@portfolio-content/accessibility';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { PageMain } from '@portfolio-patterns/PageMain';
import { Prose } from '@portfolio-patterns/Prose';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'accessibility' });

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
