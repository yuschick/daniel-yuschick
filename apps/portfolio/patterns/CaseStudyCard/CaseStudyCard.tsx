import { labels } from '@portfolio-content/home';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { ThemedImage } from '@portfolio-patterns/ThemedImage';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './CaseStudyCard.module.css';
import type { CaseStudyCardProps } from './CaseStudyCard.types';
import { outcomesLine } from './outcomesLine';

/**
 * PluginCard's measured sizes, since the cards share its grid: the full width
 * until they pair up at about 54rem, then under 45vw, up to 610px (D6). Work's
 * three across are narrower still, so this errs toward sharp.
 */
const COVER_SIZES = '(width < 54rem) 100vw, (width < 87.5rem) 45vw, 38.25rem';

/**
 * A system Daniel led: its case study's hero, the organization and his role, a
 * summary, the outcomes and a link to the case study (home-sections,
 * CaseStudyCard). The link's text repeats on the page, so its accessible name
 * adds the organization (D5). The hero is decorative here: the title names it,
 * and the page describes it (A11Y-08). Any `children` follow the outcomes,
 * under a divider, as Work's key points do (work D7).
 */
export const CaseStudyCard = function CaseStudyCard({
  caseStudy: { cover, href, organization, outcomes, role, summary },
  children,
}: CaseStudyCardProps) {
  return (
    <Card>
      {cover !== undefined && (
        <Card.Media objectFit="cover">
          {/* Direct children, so Card.Media sizes and fits it in flow (D6) */}
          <ThemedImage
            alt=""
            placeholder="blur"
            sizes={COVER_SIZES}
            src={cover}
          />
        </Card.Media>
      )}
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <Heading as="h3" intent="strong" size="s">
            {organization}
          </Heading>
          <Typography intent="highlight" size="s" weight="strong">
            {role}
          </Typography>
        </div>
      </Card.Title>
      <Card.Content>
        <div className="stack">
          <Typography size="m">{summary}</Typography>
          {outcomes.length > 0 && (
            <Typography intent="highlight" size="s">
              {outcomesLine({ outcomes })}
            </Typography>
          )}
          {children !== undefined && (
            <div className={styles.more}>{children}</div>
          )}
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
