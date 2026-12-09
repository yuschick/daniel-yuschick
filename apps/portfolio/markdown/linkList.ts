import { link } from './link';
import { list } from './list';

/** One link that may not exist yet, such as an appearance's slides. */
export interface OptionalLink {
  href?: string;
  label: string;
}

export interface LinkListOptions {
  links: OptionalLink[];
}

/**
 * Renders a list of links, leaving out any without an href, so a link that
 * doesn't exist renders nothing (home-sections D12).
 *
 * @returns The list, or `''` when no link has an href.
 */
export function linkList({ links }: LinkListOptions): string {
  return list({
    items: links.flatMap(({ href, label }) =>
      href === undefined ? [] : [link({ href, label })],
    ),
  });
}
