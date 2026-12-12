import postiHero from '@portfolio-assets/case-studies/posti/hero.png';

import type { CaseStudyContent } from './case-study.types';

/**
 * Posti. The card's copy is Work's (work, Content); the page's is the
 * case study draft in Figma ("Case Study — A (aside)", 556:27043), apart from
 * the stand-ins marked TBC there.
 */
export const posti = {
  // Shorter than Figma's drafts: it's the TL;DR (case-study D11)
  keyPoints: [
    'Aligned the directors of technology and design behind a three-year roadmap.',
    'Introduced shared system terminology and a three-tier, multi-brand design token architecture.',
    'Split the system into modular packages that products could adopt one at a time.',
    'Made releases predictable, with testing and community planning before every major one.',
    'Ran monthly info sessions, biweekly office hours, and community release-planning workshops.',
    'Set up a centralized support channel and transparent release roadmaps, deprecation policies and governance models.',
  ],
  organization: 'Posti',
  outcomes: [
    '2 major versions and 24 sprint releases, all on time',
    '46+ accessibility fixes in one release',
    'info session attendance tripled',
  ],
  page: {
    approach: [
      [
        {
          kind: 'text',
          text: 'It started with words. Shared terminology and a three-tier token architecture gave designers and developers one vocabulary. Then the system moved into a monorepo of separately shipped packages, so products could adopt it one package at a time instead of all at once. Along the way, Styled Components gave way to CSS Modules, multiple ID-generation libraries to React’s useId hook and several animation libraries to plain CSS, so every package carried less weight and vulnerabilities.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Every major release went through four stages: community and internal planning workshops, development with visual regression testing, canary and release-candidate testing with core product teams, and the release itself, with migration guides, codemods, and increased pairing support in more frequent office hours. Nothing reached a product team without warning. The first major release alone fixed 46+ accessibility issues, among them the focus indicators of all interactive components in the system in Forced Colors Mode.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Alongside the code came the people: monthly info sessions, biweekly office hours, one Slack and Teams support channel with automated release updates, and versioned documentation with transparent deprecation and governance models, release plans, and system roadmaps.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web'],
      teamSize: '2–3',
      technologies: [
        'React',
        'CSS Modules',
        'Figma',
        'Three-tier, multi-brand design tokens',
        'Lerna monorepo for modular package ecosystem',
        'Chromatic, Storybook & zeroheight',
      ],
      timeline: '11.2024 - 01.2026',
    },
    challenge: [
      [
        {
          kind: 'text',
          text: 'Posti’s design system, used across two brands and more than 25 products, was a set of React components loosely tied to a Figma kit. It had no governance, no roadmap and unversioned documentation. Focus indicators disappeared in Forced Colors Mode, and every request shipped immediately, even when it broke the products using it. Without coding standards or governance models defined, the codebase owned different naming conventions, redundant dependencies, and deep accessibility errors.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'So most products forked the system or pinned an old version. It carried deep technical, design and trust debt, and the European Accessibility Act set the deadline to pay it down.',
        },
      ],
    ],
    // No figures yet, so no `figures`
    hero: {
      alt: 'Posti’s OmaPosti service on two screens: the website on a laptop, and the app’s home screen on a phone, with letters, invoices and parcels.',
      caption:
        'OmaPosti on the web and in the app, built on the design system.',
      src: postiHero,
    },
    lede: 'An EAA-driven rebuild of a design system teams had stopped trusting: a three-year roadmap, predictable releases and a monorepo of packages they could adopt one at a time.',
    results: {
      // The support channel, before and after
      description:
        '“When will this be fixed?” became “Will this be in this sprint’s release?”',
      stats: [
        // The first major release's notes: 25 accessibility bug fixes and 21 accessibility improvements
        // { label: 'Accessibility fixes in one release', value: '46+' },
        { label: 'Increased component accessibility', value: '63%' },
        { label: 'On-time sprint releases', value: '24' },
        // Average attendance, from about 20 to 60 in a year
        { label: 'Average info session attendance', value: '3×' },
      ],
    },
    roleDetail: {
      intro:
        'I owned the system end to end: its roadmap, releases, governance, documentation and community, and the alignment between design and development. I led development throughout, and for the last six months I was lead designer too.',
      responsibilities: [
        'Aligned the directors of technology and design on a three-year roadmap.',
        'Set the release cycles for major versions and biweekly sprint releases.',
        'Led the design token architecture and the move to a monorepo of packages.',
        'Ran the system’s community: info sessions, office hours and support.',
      ],
    },
  },
  role: 'Design System Lead',
  slug: 'posti',
  summary:
    'Led an EAA-driven rebuild: a three-year roadmap, predictable releases and a monorepo of packages teams could adopt one at a time.',
} satisfies CaseStudyContent;
