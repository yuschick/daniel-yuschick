import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

export interface PageProseProps {
  /** The page's eyebrow, `h1` and lede. */
  intro: PageIntroContent;
  /** The page's running text, one entry per paragraph. */
  paragraphs: ProseParagraph[];
}
