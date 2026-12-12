import { PageAction } from '@portfolio-patterns/PageAction';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Prose } from '@portfolio-patterns/Prose';

import type { WorkIntroProps } from './WorkIntro.types';

/**
 * Work's first band in PageLayout: the intro, its two paragraphs and one call
 * to action, at the content column's start (work D4, D9).
 */
export const WorkIntro = function WorkIntro({ intro }: WorkIntroProps) {
  const { body, cta } = intro;

  return (
    <PageLayout mainSize="fill">
      <PageIntro intro={intro}>
        <Prose paragraphs={body} />
        <PageAction action={cta} />
      </PageIntro>
    </PageLayout>
  );
};
