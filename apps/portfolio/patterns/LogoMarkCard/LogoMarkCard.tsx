import { Link, linkName } from '@portfolio-patterns/Link';
import Image from 'next/image';

import { DownloadIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './LogoMarkCard.module.css';
import type { LogoMarkCardProps } from './LogoMarkCard.types';

/**
 * A logo mark to download (media-kit, LogoMarkCard). The preview is the file
 * itself on the tile it's for (D11). Card requires Content, which Figma hides
 * here, so it's empty (D17). "Download SVG" repeats, so the link's name adds
 * the card's title (home-sections D5).
 */
export const LogoMarkCard = function LogoMarkCard({
  item: { background, fileName, image, label, title },
}: LogoMarkCardProps) {
  return (
    <Card>
      <Card.Media objectFit="contain">
        <Image
          alt=""
          className={styles.tile}
          data-background={background}
          src={image}
        />
      </Card.Media>
      <Card.Title>
        <Heading as="h3" intent="strong" size="xs">
          {title}
        </Heading>
      </Card.Title>
      <Card.Content>{null}</Card.Content>
      <Card.Actions>
        <Typography as="span" size="m">
          <Anchor
            aria-label={linkName({ context: title, label })}
            as={Link}
            download={fileName}
            href={image.src}
            iconLeading={DownloadIcon}
            intent="strong"
            variant="inline"
          >
            {label}
          </Anchor>
        </Typography>
      </Card.Actions>
    </Card>
  );
};
