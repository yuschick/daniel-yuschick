import { labels } from '@portfolio-content/home';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './CaseStudyCard.module.css';
import type { CaseStudyCardProps } from './CaseStudyCard.types';

/**
 * A system Daniel led: the organisation and his role, a summary, the outcomes
 * and a link to the case study (home-sections, CaseStudyCard). The link's
 * text repeats on the page, so its accessible name adds the organisation (D5).
 */
export const CaseStudyCard = function CaseStudyCard({
  caseStudy: { href, keyPoints, organisation, outcomes, role, summary },
}: CaseStudyCardProps) {
  return (
    <Card>
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <Heading as="h3" intent="strong" size="s">
            {organisation}
          </Heading>
          <Typography intent="brand" size="s" weight="strong">
            {role}
          </Typography>
        </div>
      </Card.Title>
      <Card.Content>
        {/* With key points, it fills the content row, so each card's disclosure lines up across a row (work D7) */}
        <div
          className={cx('stack', styles.content)}
          // Only with key points, so Home's markup is unchanged (D7)
          data-has-key-points={keyPoints === undefined ? undefined : 'true'}
        >
          <Typography size="m">{summary}</Typography>
          <Typography intent="highlight" size="s">
            {outcomes}
          </Typography>
          {keyPoints !== undefined && (
            <div className={styles['key-points']}>
              <Disclosure context={organisation} summary={labels.keyPoints}>
                <ul className={cx('stack', styles.points)}>
                  {keyPoints.map((point) => (
                    <li key={point}>
                      <Typography as="span" size="m">
                        {point}
                      </Typography>
                    </li>
                  ))}
                </ul>
              </Disclosure>
            </div>
          )}
        </div>
      </Card.Content>
      <Card.Actions>
        <Anchor
          as={Link}
          aria-label={linkName({
            context: organisation,
            label: labels.readCaseStudy,
          })}
          href={href}
          iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}
          intent="brand"
          variant="inline"
        >
          {labels.readCaseStudy}
        </Anchor>
      </Card.Actions>
    </Card>
  );
};
