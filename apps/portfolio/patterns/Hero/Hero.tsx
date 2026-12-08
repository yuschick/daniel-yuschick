import { AvailabilityStatus } from '@portfolio-patterns/AvailabilityStatus';
import { BrandMark } from '@portfolio-patterns/BrandMark';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Heading, Typography } from '@dy/react';

import styles from './Hero.module.css';
import type { HeroProps } from './Hero.types';

/**
 * The page's introduction and its `h1`: the copy and the headshot, over the
 * BrandMark and a diagonal brand panel. It isn't a Section, so it has no `h2`
 * and no labelled band (home-sections, Hero).
 *
 * The copy and the headshot share a row, and stack once the Hero's container
 * is too narrow for both, when the brand panel hides too.
 */
export const Hero = function Hero({ hero }: HeroProps) {
  const [talkAction, speakAction] = hero.actions;

  return (
    <div className={cx('full-bleed', styles.hero)}>
      {/* The mark comes first, so the brand panel, later in the DOM, covers its fourth slash */}
      <div aria-hidden="true" className={styles.mark}>
        <BrandMark />
      </div>
      <div className={styles.frame}>
        {/* Inside the frame, so the panel's container query reaches it; its containing block is still the band */}
        <div aria-hidden="true" className={styles.decoration}>
          <span className={styles.panel} />
        </div>
        <div className={styles.content}>
          <div className={cx('stack', styles.copy)}>
            <Typography
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              {hero.eyebrow}
            </Typography>
            <Heading as="h1" intent="strong" size="xl">
              {hero.name}
            </Heading>
            <span aria-hidden="true" className={styles.accent} />
            <AvailabilityStatus label={hero.availability} />
            <Typography size="l">{hero.lede}</Typography>
            <div className={cx('cluster', styles.actions)}>
              <Anchor
                as={Link}
                href={talkAction.href}
                iconTrailing={linkIcon({
                  href: talkAction.href,
                  icon: ArrowRightIcon,
                })}
                intent="brand"
                size="m"
                variant="filled"
              >
                {talkAction.label}
              </Anchor>
              <Anchor
                as={Link}
                href={speakAction.href}
                iconTrailing={linkIcon({
                  href: speakAction.href,
                  icon: ArrowRightIcon,
                })}
                intent="strong"
                size="m"
                variant="outlined"
              >
                {speakAction.label}
              </Anchor>
            </div>
          </div>
          <div className={styles.headshot}>
            <Image
              alt={hero.headshot.alt}
              className={styles.image}
              fetchPriority="high"
              loading="eager"
              placeholder="blur"
              sizes="(width < 48rem) 100vw, 23.125rem"
              src={hero.headshot.src}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
