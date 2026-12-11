import type { CaseStudyContent } from './case-study.types';

/**
 * Posti. The card's copy is Work's (work, Content); the page's is the
 * case study draft in Figma ("Case Study — A (aside)", 556:27043), apart from
 * the stand-ins marked TBC there.
 */
export const posti = {
  // Work's wording; Figma's page draft words points 1, 2 and 5 a little differently
  keyPoints: [
    'Aligned the directors of technology and design on a three-year roadmap, broken down into major and biweekly “sprint” releases.',
    'Introduced shared terminology and a three-tier token architecture that served Posti’s multiple brands.',
    'Moved the system into a monorepo of separately shipped packages, so products could adopt it incrementally.',
    'Ran every major release through community planning, visual regression testing and release-candidate testing with core product teams, with migration guides.',
    'Set up monthly info sessions, biweekly office hours, a centralized support channel with automated release updates, and versioned documentation with deprecation policies.',
  ],
  organization: 'Posti',
  outcomes: [
    '2 major versions and 48 sprint releases, all on time',
    '46 accessibility fixes in one release',
    'info session attendance tripled',
  ],
  page: {
    approach: [
      [
        {
          kind: 'text',
          text: 'It started with words. Shared terminology and a three-tier token architecture gave designers and developers one vocabulary. Then the system moved into a monorepo of separately shipped packages, so products could adopt it one package at a time instead of all at once. Along the way, Styled Components gave way to CSS Modules, three ID libraries to React’s useId hook and two animation libraries to plain CSS, so every package carried less.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Every major release went through four stages: community planning, development with visual regression testing, release-candidate testing with core product teams, and the release itself, with migration guides. Nothing reached a product team without warning. The first major release alone fixed 46 accessibility issues, among them the focus indicators of eight components in Forced Colors Mode.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Alongside the code came the people: monthly info sessions, biweekly office hours, one Slack and Teams support channel with automated release updates, and versioned documentation with deprecation policies.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web'],
      // TBC in Figma: size and roles
      team: 'TBC',
      technologies: [
        'React',
        'CSS Modules',
        'Figma',
        'Three-tier design tokens',
        'Monorepo of packages',
        'Visual regression testing',
      ],
      // TBC in Figma
      timeline: 'TBC',
    },
    challenge: [
      [
        {
          kind: 'text',
          text: 'Posti’s design system, used across two brands and more than 25 products, was a set of React components loosely tied to a Figma kit. It had no governance, no roadmap and unversioned documentation. Focus indicators disappeared in Forced Colors Mode, and every request shipped immediately, even when it broke the products using it.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'So most products forked the system or pinned an old version. It carried deep technical, design and trust debt, and the European Accessibility Act set the deadline to pay it down.',
        },
      ],
    ],
    // A placeholder in Figma, so its image and alt are TBC
    figure: {
      alt: 'TBC',
      caption: 'Documentation and release notes for a sprint release.',
      src: 'TBC',
    },
    // A placeholder in Figma, so its image and alt are TBC
    hero: {
      alt: 'TBC',
      caption: 'Posti’s web platform, built on the design system.',
      src: 'TBC',
    },
    lede: 'An EAA-driven rebuild of a design system teams had stopped trusting: a three-year roadmap, predictable releases and a monorepo of packages they could adopt one at a time.',
    results: {
      // The support channel, before and after
      description:
        '“When will this be fixed?” became “Will this be in this sprint’s release?”',
      stats: [
        // The first major release's notes: 25 accessibility bug fixes and 21 accessibility improvements
        { label: 'Accessibility fixes in one release', value: '46' },
        { label: 'On-time sprint releases', value: '48' },
        // Average attendance, from about 20 to 60 in a year
        { label: 'Average info session attendance', value: '3×' },
      ],
    },
    roleDetail: {
      intro:
        'I led design and engineering through the rebuild, and owned the system’s roadmap, releases and community.',
      responsibilities: [
        'Aligned the directors of technology and design on a three-year roadmap.',
        'Set the release cycle: one major release a year, sprint releases every two weeks.',
        'Led the token architecture and the move to a monorepo of packages.',
        'Ran the system’s community: info sessions, office hours and support.',
      ],
    },
  },
  role: 'Design System Lead',
  slug: 'posti',
  summary:
    'Led an EAA-driven rebuild: a three-year roadmap, predictable releases and a monorepo of packages teams could adopt one at a time.',
} satisfies CaseStudyContent;
