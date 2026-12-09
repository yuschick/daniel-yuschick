import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Heading, Typography } from '@dy/react';

import styles from './Materials.module.css';
import type { MaterialsProps } from './Materials.types';

/**
 * The CV, the deck and the media kit, for hiring managers, event organisers
 * and editors (Figma 526:24541). A region named by its `h2`, not an `aside`,
 * since a complementary landmark can't sit inside `main` (about D7). Its
 * parent owns the separator and the placement (AboutIntro).
 */
export const Materials = function Materials({ materials }: MaterialsProps) {
  return (
    <section
      aria-labelledby={materials.id}
      className={cx('stack', styles.materials)}
    >
      <Heading as="h2" id={materials.id} intent="strong" size="xs">
        {materials.title}
      </Heading>
      <Typography intent="subtle" size="m">
        {materials.description}
      </Typography>
      <ul className={cx('stack', styles.items)} role="list">
        {materials.items.map((item) => (
          <li key={item.href}>
            <Typography as="span" size="m">
              <Anchor
                as={Link}
                download={item.isDownload}
                href={item.href}
                iconLeading={item.icon}
                intent="strong"
                variant="inline"
              >
                {item.label}
              </Anchor>
            </Typography>
          </li>
        ))}
      </ul>
    </section>
  );
};
