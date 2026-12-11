import type { CaseStudyContent } from './case-study.types';

/**
 * This portfolio. The card's copy is Work's, whose visible heading wins over
 * the layers' "This portfolio" (work D12). Figma has no page for it yet, so
 * the page's copy is drafted from what the repo does, until Daniel edits it.
 */
export const portfolio = {
  // Drafted from what the repo does (work C2)
  keyPoints: [
    'Tokens and icons synced from Figma, built to CSS, SVG and React, with contrast pairs checked at build time.',
    'Every component and page starts as a spec, approved only when a person merges it.',
    'Builds held to deterministic gates, hooks and a cold AI reviewer, for three review rounds at most.',
    'Coding standards with permanent rule IDs, enforced by ESLint and Stylelint wherever a tool can check them.',
    'A conformance scorer that records rules met, escape hatches and adoption on every pull request.',
  ],
  organization: 'Daniel Yuschick',
  outcomes: [
    'Figma to approved spec to reviewed build, for every component and page: measuring impact over time',
  ],
  page: {
    approach: [
      [
        {
          kind: 'text',
          text: 'Figma is the source of truth. Tokens and icons sync from it into the repo, and the build turns them into CSS, SVG and React, checking every contrast pair on the way. Coding standards carry permanent rule IDs, and ESLint and Stylelint enforce every rule a tool can check.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Nothing gets built without a spec, and a spec is approved only when a person merges it. Agents then build to it, held to deterministic gates, hooks and a cold reviewer that has never seen the work, for three review rounds at most.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'Every pull request records a conformance score: the rules met, the escape hatches taken and the system’s adoption, so its impact can be measured over time instead of assumed.',
        },
      ],
    ],
    atAGlance: {
      platforms: ['Web'],
      team: 'Daniel, with AI agents',
      technologies: [
        'Next.js',
        'React',
        'TypeScript',
        'Turborepo',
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
          text: 'So the question was whether a design system’s own rules could keep agents to the same standard as the rest of the team, and whether that could be shown rather than claimed.',
        },
      ],
    ],
    figure: { alt: 'TBC', caption: 'TBC', src: 'TBC' },
    hero: { alt: 'TBC', caption: 'TBC', src: 'TBC' },
    lede: 'A design system serving a single product: this site. AI agents do the building, and every change has to prove itself against the system’s own rules.',
    results: {
      description: 'Every component and page, from Figma to a reviewed build.',
      stats: [
        { label: 'Product', value: '1' },
        { label: 'Standards domains', value: '7' },
        { label: 'Review rounds at most', value: '3' },
      ],
    },
    roleDetail: {
      intro:
        'I designed the system, wrote its rules, and direct the agents that build it.',
      responsibilities: [
        'Designed the tokens, components and pages in Figma.',
        'Wrote the coding standards and the skills the agents follow.',
        'Approve every spec and review every build.',
      ],
    },
  },
  role: 'Design Systems Architect',
  slug: 'portfolio',
  summary:
    'A design system serving a single product: this site. AI agents do the building, and every change has to prove itself against the system’s own rules.',
} satisfies CaseStudyContent;
