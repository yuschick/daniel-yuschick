import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Typography } from '@dy/react';

import styles from './Materials.module.css';
import type { MaterialsProps } from './Materials.types';

/**
 * The CV, the deck and the media kit, for hiring managers, event organisers
 * and editors: the links in About's PageAside, under its header (speaking
 * D19). PageAside owns the region, its `h2` and the description.
 */
export const Materials = function Materials({ items }: MaterialsProps) {
  return (
    <ul className={cx('stack', styles.materials)} role="list">
      {items.map((item) => (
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
  );
};
