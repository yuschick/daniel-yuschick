import type { SiteLink } from '@portfolio-content/site';
import type { StaticImageData } from 'next/image';

/** One of the Hero's two actions. The Hero sets each one's appearance by position. */
export type HeroAction = SiteLink;

export interface HeroContent {
  /** "Let's talk", then "Invite me to speak": the first is filled, the second outlined. */
  actions: [HeroAction, HeroAction];
  /** The status line beside the dot. */
  availability: string;
  /** The line above the name, in sentence case: CSS uppercases it (A11Y-15). */
  eyebrow: string;
  /** The page's largest image above the fold, with its alt text (A11Y-08). */
  headshot: { alt: string; src: StaticImageData };
  /** The introduction under the name. */
  lede: string;
  /** The page's `h1`. */
  name: string;
}

export interface HeroProps {
  hero: HeroContent;
}
