import { DescriptionList } from '@portfolio-patterns/DescriptionList';
import { Link, linkIcon } from '@portfolio-patterns/Link';

import { Anchor } from '@dy/react';

import type { ProfilesProps } from './Profiles.types';

/**
 * Daniel's pronouns and profiles as a description list, in the PageAside of
 * Media kit and About, under its header (media-kit D12, about D17). A profile
 * is a link to another site, with the up-right arrow; any other value is
 * plain text. PageAside owns the region, its `h2` and the description, and
 * DescriptionList the type and spacing.
 */
export const Profiles = function Profiles({ items }: ProfilesProps) {
  return (
    <DescriptionList
      items={items.map(({ href, term, value }) => ({
        description:
          href === undefined ? (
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
          ),
        term,
      }))}
    />
  );
};
