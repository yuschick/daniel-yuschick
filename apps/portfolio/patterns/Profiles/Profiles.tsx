import { DescriptionList } from '@portfolio-patterns/DescriptionList';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { PageAside } from '@portfolio-patterns/PageAside';

import { Anchor } from '@dy/react';

import type { ProfilesProps } from './Profiles.types';

/**
 * The PageAside of Daniel's pronouns and profiles that About, Contact and
 * Media kit share (media-kit D12, about D17). A profile is a link to another
 * site, with the up-right arrow; any other value is plain text.
 */
export const Profiles = function Profiles({
  description,
  id,
  items,
  title,
}: ProfilesProps) {
  return (
    <PageAside description={description} id={id} size="s" title={title}>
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
    </PageAside>
  );
};
