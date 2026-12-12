import { caseStudyPage } from '@portfolio-content/case-studies';
import { labels } from '@portfolio-content/home';
import { Breadcrumbs } from '@portfolio-patterns/Breadcrumbs';
import { BulletList } from '@portfolio-patterns/BulletList';
import { ContentSection } from '@portfolio-patterns/ContentSection';
import { DescriptionList } from '@portfolio-patterns/DescriptionList';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { Figure } from '@portfolio-patterns/Figure';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageWithAside } from '@portfolio-patterns/PageWithAside';
import { Prose } from '@portfolio-patterns/Prose';
import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './CaseStudyBody.module.css';
import type { CaseStudyBodyProps } from './CaseStudyBody.types';

/** The main column: 57rem beside the aside, and the reading measure or the viewport once stacked. */
const FIGURE_SIZES =
  '(width >= 87.5rem) 57rem, (width >= 67rem) calc(100vw - 29rem), (width >= 40.5rem) 37.5rem, 100vw';

/**
 * A case study's first band (case-study D3): the intro with its breadcrumbs
 * and key points, then the role, the challenge and the approach, beside "At a
 * glance", or above it once the layout stacks. The hero and the figures
 * render only when the case study has them (D5).
 */
export const CaseStudyBody = function CaseStudyBody({
  caseStudy: { keyPoints, organization, page, role },
}: CaseStudyBodyProps) {
  const { approach, atAGlance, challenge, figures = [], hero } = page;
  const { terms } = caseStudyPage.atAGlance;

  return (
    <PageWithAside
      aside={
        <PageAside
          id={caseStudyPage.atAGlance.id}
          size="s"
          title={caseStudyPage.atAGlance.title}
        >
          <DescriptionList
            items={[
              { description: atAGlance.team, term: terms.team },
              { description: atAGlance.timeline, term: terms.timeline },
              {
                description: atAGlance.platforms.join(', '),
                term: terms.platforms,
              },
              {
                description: <BulletList items={atAGlance.technologies} />,
                term: terms.technologies,
              },
            ]}
          />
        </PageAside>
      }
    >
      <div className={cx('stack', styles.intro)}>
        <PageIntro
          breadcrumbs={
            <Breadcrumbs
              ancestors={[{ href: '/work', label: 'Work' }]}
              current={organization}
            />
          }
          intro={{ lede: page.lede, title: organization }}
        />
        <Disclosure context={organization} summary={labels.keyPoints}>
          <BulletList items={keyPoints} />
        </Disclosure>
      </div>
      {hero !== undefined && (
        <Figure figure={hero} isEager sizes={FIGURE_SIZES} />
      )}
      <div className={cx('stack', styles.text)}>
        <ContentSection {...caseStudyPage.role}>
          <Typography intent="highlight" size="l" weight="strong">
            {role}
          </Typography>
          <Typography size="m">{page.roleDetail.intro}</Typography>
          <BulletList items={page.roleDetail.responsibilities} />
        </ContentSection>
        <ContentSection {...caseStudyPage.challenge}>
          <Prose paragraphs={challenge} />
        </ContentSection>
        <ContentSection {...caseStudyPage.approach}>
          <Prose paragraphs={approach} />
        </ContentSection>
      </div>
      {figures.length > 0 && (
        <div className={cx('grid', styles.figures)}>
          {figures.map((figure) => (
            <Figure figure={figure} key={figure.src.src} sizes={FIGURE_SIZES} />
          ))}
        </div>
      )}
    </PageWithAside>
  );
};
