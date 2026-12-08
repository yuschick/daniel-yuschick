import { labels } from '@portfolio-content/home';
import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import Image from 'next/image';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Typography } from '@dy/react';

import styles from './PluginCard.module.css';
import type { PluginCardProps } from './PluginCard.types';

/**
 * An open-source Stylelint plugin: its cover, name, downloads, description and
 * repository (home-sections, PluginCard). The cover sets the name as a logo,
 * which the heading repeats, so it's decorative (A11Y-08).
 */
export const PluginCard = function PluginCard({
  plugin: { cover, description, downloads, href, name },
}: PluginCardProps) {
  return (
    <Card>
      <Card.Media objectFit="cover">
        {/* `fill` needs a positioned parent, which Card.Media isn't (D6) */}
        <div className={styles.cover}>
          <Image
            alt=""
            className={styles.image}
            fill
            placeholder="blur"
            sizes="(width < 48rem) 100vw, 50vw"
            src={cover}
          />
        </div>
      </Card.Media>
      <Card.Title>
        <Heading as="h3" intent="strong" size="s">
          {name}
        </Heading>
      </Card.Title>
      <Card.Content>
        <div className="stack">
          <Typography intent="highlight" size="s" weight="strong">
            {downloads}
          </Typography>
          <Typography size="m">{description}</Typography>
        </div>
      </Card.Content>
      <Card.Actions>
        <Anchor
          as={Link}
          aria-label={linkName({ context: name, label: labels.viewOnGitHub })}
          href={href}
          iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}
          intent="brand"
          variant="inline"
        >
          {labels.viewOnGitHub}
        </Anchor>
      </Card.Actions>
    </Card>
  );
};
