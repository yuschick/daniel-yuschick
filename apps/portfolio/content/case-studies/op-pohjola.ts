import opPohjolaHeroDark from '@portfolio-assets/case-studies/op-pohjola/hero--dark.png';
import opPohjolaHeroLight from '@portfolio-assets/case-studies/op-pohjola/hero--light.jpg';

import type { CaseStudyContent } from './case-study.types';

/**
 * OP Pohjola. The card's copy is Work's (work, Content), which Home now shares.
 * Figma has no page for it yet, so the page's copy is drafted from the Canva
 * deck's OP Pohjola page, in the shape of Posti's draft, until Daniel edits it.
 */
export const opPohjola = {
  keyPoints: [
    'Organized new ways of working across design, web, Android and iOS platforms.',
    'Defined a taxonomy system to govern design tokens, components, properties, and values.',
    'Led the multi-mode, three-tier design token architecture.',
    'Automated design tokens and icons pipelines from Figma to platform codebases.',
    'Implemented AI rules and skills to enforce coding standards and EAA accessibility requirements.',
  ],
  organization: 'OP Pohjola',
  outcomes: [],
  page: {
    approach: [
      [
        {
          kind: 'text',
          text: 'It started with the team. Designers and web, Android and iOS developers came together as one system team, and the organization gained a core team with extension libraries for the banking and insurance domains, so each domain could build on the system without forking it.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Then came one language. A system-wide taxonomy for naming tokens, components and properties the same way on every platform, and a three-tier token architecture carried light, dark and high-contrast modes. AI-assisted pipelines replaced manual icon and design token handoffs, publishing from Figma to each platform’s codebase.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'AI rules and skills were built to enforce coding standards and EAA accessibility requirements, while integrating with Figma and zeroheight MCP servers. Multiple pilot projects adopted the system through early, canary releases, with product owners, design leads and development leads aligned on its direction.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web', 'Android', 'iOS'],
      teamSize: '10–14',
      technologies: [
        'React',
        'TypeScript',
        'CSS Modules',
        'Figma MCP',
        'Three-tier, multi-mode design tokens',
        'AI-assisted pipelines',
        'Zeroheight MCP',
        'Storybook',
      ],
      timeline: '01.2026–12.2026',
    },
    challenge: [
      [
        {
          kind: 'text',
          text: 'The legacy OP Pohjola design system was web-only. It had no roadmap, no release management, no version control, no community engagement and no governance model.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Yet the renewed system had to carry the organization’s 2030 Omnichannel initiative: one experience across web, Android and iOS that leveraged AI and was built atop the new organization architecture.',
        },
      ],
    ],
    // No figures yet, so no `figures`
    hero: {
      alt: 'OP Pohjola’s digital services on two screens: the OP-mobile page of op.fi on a laptop, and the app’s home screen on a phone, with payments, accounts and cards.',
      caption: 'OP Pohjola on the web and in the OP-mobile app.',
      src: { dark: opPohjolaHeroDark, light: opPohjolaHeroLight },
    },
    lede: 'Turning a web-only design system into one AI-enabled, multi-platform system for web, Android and iOS.',
    results: {
      // Teams forwarded the invites to others: the community grew on its own (Daniel's Converge talk)
      description: 'The info session invites started forwarding themselves.',
      stats: [
        // Web, then Android and iOS
        { from: '1', label: 'Platforms', value: '3' },
        { label: 'Products and teams', value: '75+' },
        // Light, dark and high contrast
        { label: 'Color modes', value: '3' },
      ],
    },
    roleDetail: {
      intro:
        'I led the system’s engineering across platforms, and its move to AI-assisted workflows.',
      responsibilities: [
        'Reallocated the team across design and web, Android and iOS development.',
        'Defined the taxonomy and the three-tier, multi-mode design token architecture.',
        'Built the pipelines and AI workflows from Figma to code.',
        'Supported the pilot projects, and kept the engineering, design and accessibility leads informed.',
      ],
    },
  },
  role: 'Lead Design System Engineer',
  slug: 'op-pohjola',
  summary:
    'Renewing a web-only legacy design system into an AI-enabled system for web, Android and iOS with multi-mode support and EAA requirements.',
} satisfies CaseStudyContent;
