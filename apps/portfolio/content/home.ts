import type { SectionAction } from '@portfolio-patterns/SectionHeader';

import { CONTACT_HREF } from './site';

/**
 * Home's sections, in page order: each one's header and band. The section
 * content itself comes with the second Home spec.
 */

export interface HomeSection {
  action?: SectionAction;
  background?: 'brand' | 'default';
  description?: string;
  hasDivider?: boolean;
  id: string;
  title: string;
}

export const homeSections = [
  {
    description:
      "The teams I've built with, the stages I've spoken on, and the pages I've written for.",
    hasDivider: true,
    id: 'good-company',
    title: 'Good company',
  },
  {
    // The href isn't annotated in Figma yet; the section-content spec settles it.
    action: { href: '/about', kind: 'link', label: 'See how I work' },
    description:
      'Three ways to work together, from leading a system team to coaching the one you have.',
    hasDivider: true,
    id: 'services',
    title: 'How I can help',
  },
  {
    action: { href: '/work', kind: 'link', label: 'All work' },
    description:
      "Rebuilding trust in the design systems of some of Finland's largest institutions.",
    id: 'selected-work',
    title: "Systems I've led",
  },
  {
    action: { href: CONTACT_HREF, kind: 'ask', label: 'Invite me to speak' },
    background: 'brand',
    description:
      '42 talks at 24 events in 11 countries since 2023, on accessibility and design systems.',
    id: 'speaking',
    title: 'I speak at conferences',
  },
  {
    description: 'Stylelint plugins for CSS that holds up in the real world.',
    id: 'open-source',
    title: 'I build tools for better CSS',
  },
  {
    action: {
      href: CONTACT_HREF,
      kind: 'ask',
      label: 'Commission an article',
    },
    description:
      'Accessibility, CSS and design systems, on my own site and for publications like Smashing Magazine and zeroheight.',
    id: 'latest-writing',
    title: 'I write about design systems',
  },
  {
    background: 'brand',
    description:
      "Some of my favorite work started as a simple chat. Reach out, and let's see where it takes us.",
    id: 'lets-work-together',
    title: "Let's work together",
  },
] satisfies HomeSection[];
