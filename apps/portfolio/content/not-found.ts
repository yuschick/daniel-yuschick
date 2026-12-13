import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';

import type { SiteLink } from './site';

/** Everything the 404 page shows (not-found D1). */
export interface NotFoundContent extends PageIntroContent {
  /** The label of the button that returns to the page before (D4). */
  backLabel: string;
  body: string;
  homeAction: SiteLink;
  /** The page's `<title>`. */
  pageTitle: string;
}

/** The 404's copy, exactly as typed in Figma (not-found, Content). */
export const notFound = {
  backLabel: 'Go back',
  body: 'Stay as long as you like. Just don’t eat the leaves.',
  eyebrow: '404 · Page not found',
  homeAction: { href: '/', label: 'Go home' },
  lede: 'Pages don’t. There’s nothing here but a quiet patch and a butterfly.',
  pageTitle: 'Page not found',
  title: 'Rhubarb grows in the dark',
} satisfies NotFoundContent;
