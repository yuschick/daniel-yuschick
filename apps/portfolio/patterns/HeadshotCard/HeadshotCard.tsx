import { Link, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import { DownloadIcon } from '@dy/icons/react';
import { Anchor, Card, CopyButton, Heading, Typography } from '@dy/react';

import styles from './HeadshotCard.module.css';
import type { HeadshotCardProps } from './HeadshotCard.types';
import { HEADSHOT_LABELS } from './labels';

/**
 * A headshot to download, with its suggested alt text to copy
 * (media-kit, HeadshotCard). The preview's `alt` is empty: the title and the
 * alt text beside it already describe it (D11).
 */
export const HeadshotCard = function HeadshotCard({
  item: { alt, fileName, image, label, subtitle, title },
}: HeadshotCardProps) {
  return (
    <Card>
      <Card.Media objectFit="cover">
        {/* At most about 450px wide: two across beside the aside (D11) */}
        <Image alt="" sizes="(width >= 61rem) 30rem, 100vw" src={image} />
      </Card.Media>
      <Card.Title>
        <div className={cx('stack', styles.tight)}>
          <Heading as="h3" intent="strong" size="xs">
            {title}
          </Heading>
          <Typography intent="subtle" size="s">
            {subtitle}
          </Typography>
        </div>
      </Card.Title>
      <Card.Content>
        {/* The download leads, so the alt text sits beside its Copy button (Daniel, 2026-12-11) */}
        <div className={cx('stack', styles.content)}>
          <Anchor
            as={Link}
            download={fileName}
            href={image.src}
            iconLeading={DownloadIcon}
            intent="brand"
            size="m"
            variant="filled"
          >
            {label}
          </Anchor>
          <div className={cx('stack', styles.tight)}>
            {/* The label's words carry its meaning, not only its colour (D18) */}
            <Typography intent="highlight" size="s" weight="strong">
              {HEADSHOT_LABELS.suggestedAlt}
            </Typography>
            <Typography size="m">{alt}</Typography>
          </div>
        </div>
      </Card.Content>
      <Card.Actions>
        <div className={cx('stack', styles.actions)}>
          <CopyButton
            aria-label={linkName({
              context: title,
              label: HEADSHOT_LABELS.copyAlt,
            })}
            copiedAriaLabel={linkName({
              context: `${title} ${HEADSHOT_LABELS.altText}`,
              label: HEADSHOT_LABELS.copied,
            })}
            text={alt}
          >
            {HEADSHOT_LABELS.copyAlt}
          </CopyButton>
        </div>
      </Card.Actions>
    </Card>
  );
};
