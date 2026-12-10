import { CopyButton } from '@portfolio-patterns/CopyButton';
import { formatTextCount } from '@portfolio-utils/countText';
import { cx } from '@portfolio-utils/cx';

import { Card, Heading, Typography } from '@dy/react';

import styles from './BioCard.module.css';
import type { BioCardProps } from './BioCard.types';

/**
 * A bio to copy, with its counts derived from the text (media-kit, BioCard;
 * D5). Its Copy label is unique on the page, so it's the button's name (D8).
 */
export const BioCard = function BioCard({
  item: { copyLabel, text, title },
}: BioCardProps) {
  return (
    <Card>
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <Heading as="h3" intent="strong" size="xs">
            {title}
          </Heading>
          <Typography intent="highlight" size="s">
            {formatTextCount({ text })}
          </Typography>
        </div>
      </Card.Title>
      <Card.Content>
        <Typography size="m">{text}</Typography>
      </Card.Content>
      <Card.Actions>
        <div className={cx('stack', styles.actions)}>
          <CopyButton label={copyLabel} text={text} />
        </div>
      </Card.Actions>
    </Card>
  );
};
