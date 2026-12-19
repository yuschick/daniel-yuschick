import portfolioHeroDark from '@portfolio-assets/case-studies/portfolio/hero--dark.png';
import portfolioHeroLight from '@portfolio-assets/case-studies/portfolio/hero--light.jpg';

import type { CaseStudyContent } from './case-study.types';

/**
 * This site's own design system, which its card and page call "Portfolio
 * System" (work D12). Figma has no page for it yet, so the copy comes from
 * what the repo does, edited with Daniel.
 */
export const portfolio = {
  // Drafted from what the repo does (work C2)
  keyPoints: [
    'Synced design tokens and icons from Figma, with color contrast pairs checked on every build.',
    'Started every component and page as a spec of facts and decisions, approved by a human before any code.',
    'Held every agent build to automated checks and a cold AI review, with a human stepping in after three failed rounds.',
    'Wrote accessibility and coding standards that linters enforce wherever a tool can check them.',
    'Scored every pull request on the rules it met, the exceptions it made and the system’s adoption.',
  ],
  organization: 'Portfolio System',
  outcomes: [],
  page: {
    approach: [
      [
        {
          kind: 'text',
          text: 'It started with one source of truth. Design tokens and icons sync from Figma into the repo, where the build turns them into CSS, SVG and React, and stops if a color contrast pair falls short of WCAG. Every coding standard has a permanent ID, so a spec, a review and a pull request can all point to the same rule. ESLint and Stylelint enforce what a tool can check, and when two rules conflict, accessibility wins.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Then came the spec. No component or page gets built without one, and only a human can approve it. An agent builds to the spec and has to pass the same linting, type, test and accessibility checks every time. Then a second agent, which hasn’t seen any of the work, reviews the result cold. If it still isn’t right after three rounds, the build stops and asks me.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Passing once doesn’t prove much, though. So every pull request records a conformance score: the rules it met, the exceptions it made and how much of the site uses the system. It’s too early to call the results, but when they come, they’ll be measured instead of assumed.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web'],
      teamSize: '1 + agents',
      technologies: [
        'Next.js',
        'React',
        'TypeScript',
        'Figma Console MCP',
        'Turborepo',
        'CSS Modules',
        'Three-tier design tokens',
        'Figma MCP',
        'Storybook',
        'Claude Code',
      ],
      timeline: 'In progress',
    },
    challenge: [
      [
        {
          kind: 'text',
          text: 'AI agents can write a lot of code quickly. Without a system to answer to, they also write a lot of inconsistent, inaccessible code quickly, and every shortcut makes the next one easier.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'So the question was whether a design system could hold agents to the same standards it holds people to, and whether that could be shown instead of just claimed.',
        },
      ],
    ],
    // No figures yet, so no `figures`
    hero: {
      alt: 'This site’s home page on two screens, a laptop and a phone, with the same name, introduction and portrait laid out for each.',
      caption: 'One page at two sizes, from one set of tokens and components.',
      src: { dark: portfolioHeroDark, light: portfolioHeroLight },
    },
    lede: 'The AI-native design system behind this site, where every change has to prove itself against the system’s own specs, decisions and rules.',
    // No Outcomes band until the conformance scorer and evals have measured
    // data to show, such as time to production, review rounds or themes
    roleDetail: {
      intro:
        'I designed the system, wrote its rules and direct the agents that build it.',
      responsibilities: [
        'Architected the three-tier design tokens, and designed the components and pages in Figma.',
        'Wrote the accessibility and coding standards, and the skills the agents follow.',
        'Approved every spec, and reviewed every design and build for quality and taste.',
      ],
    },
  },
  role: 'Design Systems Architect',
  slug: 'portfolio',
  summary:
    'The AI-native design system behind this site, where every change has to prove itself against the system’s own specs, decisions and rules.',
} satisfies CaseStudyContent;
