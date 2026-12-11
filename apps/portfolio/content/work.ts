import type { CaseStudy } from '@portfolio-patterns/CaseStudyCard/CaseStudyCard.types';
import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { Plugin } from '@portfolio-patterns/PluginCard/PluginCard.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { type HomeSection, sections } from './home';
import { INTRO_CALL_HREF, type SiteLink } from './site';

/**
 * A case study as Work shows it: the card's content, plus the key points the
 * page puts in the card as content of its own (work D7).
 */
export interface WorkCaseStudy extends CaseStudy {
  keyPoints: string[];
}

/** Everything Work shows, which the page and its Markdown twin both read (work D1). */
export interface WorkContent {
  caseStudies: HomeSection & { caseStudies: WorkCaseStudy[] };
  intro: PageIntroContent & {
    /** The paragraphs under the lede. */
    body: ProseParagraph[];
    /** The call to action under the intro (D9). */
    cta: SiteLink;
  };
  openSource: HomeSection & { plugins: Plugin[] };
}

const { 'open-source': homeOpenSource } = sections;

/**
 * Work's copy, exactly as typed in Figma, apostrophes included, apart from
 * the drafted key points of Content to confirm C1 and C2 (work, Content). The
 * plugins are Home's, so they have one source (D8).
 */
export const work = {
  caseStudies: {
    caseStudies: [
      {
        href: '/work/case-studies/posti',
        // Drafted from the deck's Posti page (C1)
        keyPoints: [
          'Aligned the directors of technology and design on a three-year roadmap, broken down into major and biweekly “sprint” releases.',
          'Introduced shared terminology and a three-tier token architecture that served Posti’s multiple brands.',
          'Moved the system into a monorepo of separately shipped packages, so products could adopt it incrementally.',
          'Ran every major release through community planning, visual regression testing and release-candidate testing with core product teams, with migration guides.',
          'Set up monthly info sessions, biweekly office hours, a centralized support channel with automated release updates, and versioned documentation with deprecation policies.',
        ],
        organisation: 'Posti',
        outcomes:
          '2 major versions and 48 sprint releases on time · info sessions grew from ~25 to 60+',
        role: 'Design System Lead',
        summary:
          'Led an EAA-driven rebuild: a three-year roadmap, predictable releases and a monorepo of packages teams could adopt one at a time.',
      },
      {
        href: '/work/case-studies/op-pohjola',
        keyPoints: [
          'Reshaped the system team around designers and web, Android and iOS developers.',
          'Set up a core system team, with extension libraries for the banking and insurance domains.',
          'Defined one taxonomy for tokens, components and properties, and a three-tier token architecture for light, dark and high-contrast modes.',
          'Replaced manual icon and token handoffs with AI-assisted pipelines from Figma to each platform’s codebase.',
          'Built AI workflows on the system’s own coding rules, with Zeroheight and Figma MCP, so AI-assisted code followed its conventions and EAA requirements.',
        ],
        organisation: 'OP Pohjola',
        outcomes:
          'One system, with shared conventions and docs across 3 platforms · 4 pilot projects through canary releases',
        role: 'Lead Design System Engineer',
        summary:
          'Turned a web-only system into one multi-platform system for web, Android and iOS, built to carry the 2030 Omnichannel initiative.',
      },
      {
        href: '/work/case-studies/portfolio',
        // Drafted from what the repo does (C2)
        keyPoints: [
          'Tokens and icons synced from Figma, built to CSS, SVG and React, with contrast pairs checked at build time.',
          'Every component and page starts as a spec, approved only when a person merges it.',
          'Builds held to deterministic gates, hooks and a cold AI reviewer, for three review rounds at most.',
          'Coding standards with permanent rule IDs, enforced by ESLint and Stylelint wherever a tool can check them.',
          'A conformance scorer that records rules met, escape hatches and adoption on every pull request.',
        ],
        // The visible heading wins over the layers' "This portfolio" (D12)
        organisation: 'Daniel Yuschick',
        outcomes:
          'Figma to approved spec to reviewed build, for every component and page: measuring impact over time',
        role: 'Design Systems Architect',
        summary:
          'A design system serving a single product: this site. AI agents do the building, and every change has to prove itself against the system’s own rules.',
      },
    ],
    description:
      'How I’ve rebuilt legacy design systems, and the trust around them.',
    id: 'case-studies',
    title: 'Case studies',
  },
  intro: {
    body: [
      [
        {
          kind: 'text',
          text: 'A design system is only as good as the trust teams put in it. When that trust runs out, teams build around the system, and every workaround makes the next one easier. Reversing that is what I do best: taking a legacy system buried in trust debt and giving it a direction people can believe in again. Most of that work happens with people: making the case to leadership, listening to the teams who rely on the system, and mentoring the ones who’ll carry it forward.',
        },
      ],
      [
        {
          kind: 'text',
          text: 'That means owning more than the code and design. I define the roadmap, the release cycles, the governance and the support model, and the measures that show whether any of it is working. Then I build the tokens, components, documentation and AI workflows that bring them all together, with rules clear enough for the people using the system and the agents building with it.',
        },
      ],
    ],
    cta: { href: INTRO_CALL_HREF, label: 'Book an intro call' },
    eyebrow: 'Work',
    lede: 'I lead and build design systems for large organizations, from token architecture and release cycles to the people who rely on them.',
    title: 'Systems teams actually use',
  },
  openSource: {
    background: 'brand',
    description: homeOpenSource.description,
    id: homeOpenSource.id,
    plugins: homeOpenSource.plugins,
    // Figma renames Home's heading on this page (D8)
    title: 'Open source',
  },
} satisfies WorkContent;
