import { BioCard } from '@portfolio-patterns/BioCard';
import { HeadshotCard } from '@portfolio-patterns/HeadshotCard';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { LogoMarkCard } from '@portfolio-patterns/LogoMarkCard';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { SectionHeader } from '@portfolio-patterns/SectionHeader';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Typography } from '@dy/react';

import styles from './MediaKitIntro.module.css';
import type { MediaKitIntroProps } from './MediaKitIntro.types';

/**
 * The Media kit's content band (media-kit D2): the intro and three sections
 * of cards in the main column, with Pronouns and profiles in the PageAside
 * beside it, or last once the layout stacks. PageMain paints the BrandMark
 * behind it. Each section is a region named by its `h2` (D3).
 */
export const MediaKitIntro = function MediaKitIntro({
  mediaKit,
}: MediaKitIntroProps) {
  const { bios, headshots, logoMarks, profiles } = mediaKit;

  return (
    <div className={cx('full-bleed', styles['media-kit-intro'])}>
      <div className={styles.frame}>
        <div className={styles.layout}>
          <div className={cx('stack', styles.main)}>
            <div className={styles.intro}>
              <PageIntro intro={mediaKit} />
            </div>
            <section
              aria-labelledby={headshots.id}
              className={cx('stack', styles.section)}
            >
              <SectionHeader
                description={headshots.description}
                id={headshots.id}
                title={headshots.title}
              />
              <ul className={cx('switcher', styles.cards)} role="list">
                {headshots.items.map((item) => (
                  <li className={styles.card} key={item.fileName}>
                    <HeadshotCard item={item} />
                  </li>
                ))}
              </ul>
            </section>
            <section
              aria-labelledby={bios.id}
              className={cx('stack', styles.section)}
            >
              <SectionHeader
                description={bios.description}
                id={bios.id}
                title={bios.title}
              />
              <ul className={cx('switcher', styles.cards)} role="list">
                {bios.items.map((item) => (
                  <li className={styles.card} key={item.title}>
                    <BioCard item={item} />
                  </li>
                ))}
              </ul>
            </section>
            <section
              aria-labelledby={logoMarks.id}
              className={cx('stack', styles.section)}
            >
              <SectionHeader
                description={logoMarks.description}
                id={logoMarks.id}
                title={logoMarks.title}
              />
              <ul className={cx('switcher', styles.cards)} role="list">
                {logoMarks.items.map((item) => (
                  <li className={styles.card} key={item.fileName}>
                    <LogoMarkCard item={item} />
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <PageAside
            description={profiles.description}
            id={profiles.id}
            size="s"
            title={profiles.title}
          >
            <dl className={cx('stack', styles.details)}>
              {profiles.items.map(({ href, term, value }) => (
                <div className={cx('stack', styles.detail)} key={term}>
                  <Typography as="dt" intent="subtle" size="m" weight="strong">
                    {term}
                  </Typography>
                  <Typography as="dd" size="m">
                    {href === undefined ? (
                      value
                    ) : (
                      <Anchor
                        as={Link}
                        href={href}
                        iconTrailing={linkIcon({ href })}
                        intent="strong"
                        variant="inline"
                      >
                        {value}
                      </Anchor>
                    )}
                  </Typography>
                </div>
              ))}
            </dl>
          </PageAside>
        </div>
      </div>
    </div>
  );
};
