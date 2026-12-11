import { labels } from '@portfolio-content/home';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './CaseStudyCard.module.css';
import type { CaseStudyCardProps } from './CaseStudyCard.types';
import { outcomesLine } from './outcomesLine';

/**
 * A system Daniel led: the organization and his role, a summary, the outcomes
 * and a link to the case study (home-sections, CaseStudyCard). The link's
 * text repeats on the page, so its accessible name adds the organization (D5).
 * Any `children` follow the outcomes, pinned to the content's end, as Work's
 * key points are (work D7).
 */
export const CaseStudyCard = function CaseStudyCard({
  caseStudy: { href, organization, outcomes, role, summary },
  children,
}: CaseStudyCardProps) {
  const hasMoreContent = children !== undefined;

  return (
    <Card>
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <Heading as="h3" intent="strong" size="s">
            {organization}
          </Heading>
          <Typography intent="brand" size="s" weight="strong">
            {role}
          </Typography>
        </div>
      </Card.Title>
      <Card.Content>
        <div
          className={cx('stack', styles.content)}
          // Only with more content, so Home's markup is unchanged (work D7)
          data-has-more-content={hasMoreContent ? 'true' : undefined}
        >
          <Typography size="m">{summary}</Typography>
          <Typography intent="highlight" size="s">
            {outcomesLine({ outcomes })}
          </Typography>
          {hasMoreContent && <div className={styles.more}>{children}</div>}
        </div>
      </Card.Content>
      <Card.Actions>
        <Anchor
          as={Link}
          aria-label={linkName({
            context: organization,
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
