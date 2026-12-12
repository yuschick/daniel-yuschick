import { BioCard } from '@portfolio-patterns/BioCard';
import { ContentSection } from '@portfolio-patterns/ContentSection';
import { HeadshotCard } from '@portfolio-patterns/HeadshotCard';
import { LogoMarkCard } from '@portfolio-patterns/LogoMarkCard';
import { PageAside } from '@portfolio-patterns/PageAside';
import { PageIntro } from '@portfolio-patterns/PageIntro';
import { PageWithAside } from '@portfolio-patterns/PageWithAside';
import { Profiles } from '@portfolio-patterns/Profiles';
import { cx } from '@portfolio-utils/cx';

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
    <PageWithAside
      aside={
        <PageAside
          description={profiles.description}
          id={profiles.id}
          size="s"
          title={profiles.title}
        >
          <Profiles items={profiles.items} />
        </PageAside>
      }
    >
      <div className={styles.intro}>
        <PageIntro intro={mediaKit} />
      </div>
      <ContentSection
        description={headshots.description}
        id={headshots.id}
        title={headshots.title}
      >
        <ul className={cx('switcher', styles.cards)} role="list">
          {headshots.items.map((item) => (
            <li className={styles.card} key={item.fileName}>
              <HeadshotCard item={item} />
            </li>
          ))}
        </ul>
      </ContentSection>
      <ContentSection
        description={bios.description}
        id={bios.id}
        title={bios.title}
      >
        <ul className={cx('switcher', styles.cards)} role="list">
          {bios.items.map((item) => (
            <li className={styles.card} key={item.title}>
              <BioCard item={item} />
            </li>
          ))}
        </ul>
      </ContentSection>
      <ContentSection
        description={logoMarks.description}
        id={logoMarks.id}
        title={logoMarks.title}
      >
        <ul className={cx('switcher', styles.cards)} role="list">
          {logoMarks.items.map((item) => (
            <li className={styles.card} key={item.fileName}>
              <LogoMarkCard item={item} />
            </li>
          ))}
        </ul>
      </ContentSection>
    </PageWithAside>
  );
};
