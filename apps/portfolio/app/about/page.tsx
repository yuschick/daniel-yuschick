import { about } from '@portfolio-content/about';
import { AboutIntro } from '@portfolio-patterns/AboutIntro';
import { PageMain } from '@portfolio-patterns/PageMain';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'about' });

/** About: who Daniel is, and the materials people ask for (about, The page). */
export default function About() {
  return (
    <PageMain>
      <AboutIntro about={about} />
    </PageMain>
  );
}
