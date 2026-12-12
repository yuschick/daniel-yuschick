import { Link, linkIcon } from '@portfolio-patterns/Link';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageLayout } from '@portfolio-patterns/PageLayout';
import { Prose } from '@portfolio-patterns/Prose';

import { Anchor } from '@dy/react';

import styles from './WorkIntro.module.css';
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
        {/* Its own width at the measure, the column's full width below it (D9) */}
        <div className={styles.cta}>
          <Anchor
            as={Link}
            href={cta.href}
            iconTrailing={linkIcon({ href: cta.href })}
            intent="brand"
            size="l"
            variant="filled"
          >
            {cta.label}
          </Anchor>
        </div>
      </PageIntro>
    </PageLayout>
  );
};
