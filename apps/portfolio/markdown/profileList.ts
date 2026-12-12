import type { ProfileItem } from '@portfolio-patterns/Profiles/Profiles.types';

import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';

export interface ProfileListOptions {
  items: ProfileItem[];
}

/**
 * Renders the pronouns and profiles as a list of "{term}: {value}" items,
 * each profile value as an absolute link (media-kit D13, about D12).
 *
 * @returns The list.
 */
export function profileList({ items }: ProfileListOptions): string {
  return list({
    items: items.map(
      ({ href, term, value }) =>
        `${paragraph({ text: term })}: ${
          href === undefined
            ? paragraph({ text: value })
            : link({ href, label: value })
        }`,
    ),
  });
}
