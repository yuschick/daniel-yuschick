import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { Plugin } from '@portfolio-patterns/PluginCard/PluginCard.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { type CaseStudyEntry, caseStudies } from './case-studies';
import { type HomeSection, sections } from './home';
import { INTRO_CALL_HREF, type SiteLink } from './site';

/** Everything Work shows, which the page and its Markdown twin both read (work D1). */
export interface WorkContent {
  /** Every case study, from its own file (work D2, amended). */
  caseStudies: HomeSection & { caseStudies: CaseStudyEntry[] };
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
 * Work's copy, exactly as typed in Figma, apostrophes included. The case
 * studies are their own files' (work D2, amended) and the plugins are Home's
 * (D8), so each has one source.
 */
export const work = {
  caseStudies: {
    caseStudies,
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
