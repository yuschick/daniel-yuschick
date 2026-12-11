import type { CaseStudyContent } from './case-study.types';

/**
 * OP Pohjola. The card's copy is Work's (work, Content), which Home now shares.
 * Figma has no page for it yet, so the page's copy is drafted from the Canva
 * deck's OP Pohjola page, in the shape of Posti's draft, until Daniel edits it.
 */
export const opPohjola = {
  keyPoints: [
    'Reshaped the system team around designers and web, Android and iOS developers.',
    'Set up a core system team, with extension libraries for the banking and insurance domains.',
    'Defined one taxonomy for tokens, components and properties, and a three-tier token architecture for light, dark and high-contrast modes.',
    'Replaced manual icon and token handoffs with AI-assisted pipelines from Figma to each platform’s codebase.',
    'Built AI workflows on the system’s own coding rules, with the Zeroheight and Figma MCP servers, so AI-assisted code followed its conventions and EAA requirements.',
  ],
  organization: 'OP Pohjola',
  outcomes: [
    'One system across 3 platforms, up from 1, with shared conventions and docs',
    '4 pilot projects through canary releases',
  ],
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
          text: 'Then came one language. A system-wide taxonomy named tokens, components and properties the same way on every platform, and a three-tier token architecture carried light, dark and high-contrast modes. AI-assisted pipelines replaced manual icon and token handoffs, publishing from Figma to each platform’s codebase, and TypeScript began generating the components’ declaration files, which had been written by hand for years.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'AI workflows were built on the system’s own coding rules and internal skills, with the Zeroheight and Figma MCP servers, so AI-assisted code followed the system’s conventions and EAA requirements. Four pilot projects adopted it through canary releases, with product owners, design leads and development leads aligned on its direction.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web', 'Android', 'iOS'],
      team: 'TBC',
      technologies: [
        'Figma',
        'TypeScript',
        'Three-tier design tokens',
        'AI-assisted pipelines',
        'Zeroheight',
        'Zeroheight MCP',
        'Figma MCP',
      ],
      timeline: 'TBC',
    },
    challenge: [
      [
        {
          kind: 'text',
          text: 'OP Pohjola’s design system was web-only. It had no roadmap, no release management, no version control, no community engagement and no governance model.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Yet the renewed system had to carry the organization’s 2030 Omnichannel initiative: one experience across web, Android and iOS.',
        },
      ],
    ],
    figure: { alt: 'TBC', caption: 'TBC', src: 'TBC' },
    hero: { alt: 'TBC', caption: 'TBC', src: 'TBC' },
    lede: 'Turning a web-only design system into one multi-platform system for web, Android and iOS, built to carry the 2030 Omnichannel initiative.',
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
        'Defined the taxonomy and the three-tier token architecture.',
        'Built the pipelines and AI workflows from Figma to code.',
        'Supported the pilot projects, and kept the engineering, frontend and accessibility leads informed.',
      ],
    },
  },
  role: 'Lead Design System Engineer',
  slug: 'op-pohjola',
  summary:
    'Turned a web-only system into one multi-platform system for web, Android and iOS, built to carry the 2030 Omnichannel initiative.',
} satisfies CaseStudyContent;
