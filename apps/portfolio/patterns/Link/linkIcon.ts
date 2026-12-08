import { ArrowUpRightIcon } from '@dy/icons/react';
import type { IconComponent } from '@dy/react';

import { isOtherSite } from './isOtherSite';

export interface LinkIconOptions {
  /** The link's destination. */
  href: string;
  /** The icon a link to this site shows, such as the arrow Figma draws. */
  icon?: IconComponent;
}

/**
 * Picks a link's trailing icon from its destination (home-sections D5):
 * another site always gets the up-right arrow, a `mailto:` or a fragment
 * (which includes the placeholder `#`) gets none, and a link to this site
 * gets the icon its pattern passes.
 *
 * @returns The icon to pass to `iconTrailing`, or `undefined` for none.
 */
export function linkIcon({
  href,
  icon,
}: LinkIconOptions): IconComponent | undefined {
  if (isOtherSite(href)) {
    return ArrowUpRightIcon;
  }

  if (href.startsWith('mailto:') || href.startsWith('#')) {
    return undefined;
  }

  return icon;
}
