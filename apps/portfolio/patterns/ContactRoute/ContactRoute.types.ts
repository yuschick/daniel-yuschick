import type { SiteLink } from '@portfolio-content/site';

import type { IconComponent } from '@dy/react';

export interface ContactRouteContent {
  /** One or two: the first is filled, a second outlined. */
  actions: [SiteLink] | [SiteLink, SiteLink];
  description: string;
  /** Decorative: the heading names the route (A11Y-08). */
  icon: IconComponent;
  title: string;
}

export interface ContactRouteProps {
  route: ContactRouteContent;
}
