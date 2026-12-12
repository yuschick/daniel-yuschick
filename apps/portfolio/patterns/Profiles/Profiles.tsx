import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Typography } from '@dy/react';

import styles from './Profiles.module.css';
import type { ProfilesProps } from './Profiles.types';

/**
 * Daniel's pronouns and profiles as a description list, in the PageAside of
 * Media kit and About, under its header (media-kit D12, about D17). A profile
 * is a link to another site, with the up-right arrow; any other value is
 * plain text. PageAside owns the region, its `h2` and the description.
 */
export const Profiles = function Profiles({ items }: ProfilesProps) {
  return (
    <dl className={cx('stack', styles.profiles)}>
      {items.map(({ href, term, value }) => (
        <div className={cx('stack', styles.row)} key={term}>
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
  );
};
