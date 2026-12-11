import type { CaseStudy } from '@portfolio-patterns/CaseStudyCard/CaseStudyCard.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

/** Each case study's slug: its file's name, and its page's last URL segment. */
export type CaseStudySlug = 'op-pohjola' | 'portfolio' | 'posti';

/** An image on a case study's page, with its caption. */
export interface CaseStudyFigure {
  /** What the image shows, for its `alt`. */
  alt: string;
  caption: string;
  /** The image's path. TBC until the images exist. */
  src: string;
}

/** One measured result, such as 48 "On-time sprint releases". */
export interface CaseStudyStat {
  /**
   * Where a change started, such as "1" for 1 → 3 platforms. Stats draws the
   * arrow, hidden from assistive technology, and reads it as "1 to 3".
   */
  from?: string;
  /** In sentence case: CSS uppercases it (A11Y-15). */
  label: string;
  /** As written, so it can carry a qualifier, such as "75+" or "3×". */
  value: string;
}

/** The "Outcomes" band: one line that sets up the stats, then the stats. */
export interface CaseStudyResults {
  /**
   * The band's description: an anecdote of the impact, such as a quote from
   * the work in curly quotation marks, as a paragraph (not a blockquote).
   */
  description: string;
  stats: CaseStudyStat[];
}

/** Everything a case study's own page shows beyond its card. */
export interface CaseStudyPage {
  /** "The approach": what was done, and how. */
  approach: ProseParagraph[];
  /** The quick facts of the "At a glance" aside. */
  atAGlance: {
    platforms: string[];
    team: string;
    technologies: string[];
    timeline: string;
  };
  /** "The challenge": the state of things before. */
  challenge: ProseParagraph[];
  /**
   * The images after "The approach": one figure renders on its own, and an
   * array renders its images together, as a group.
   */
  figure: CaseStudyFigure | CaseStudyFigure[];
  /** The image under the intro. */
  hero: CaseStudyFigure;
  /** The paragraph under the `h1`. */
  lede: string;
  /**
   * The "Outcomes" band. Left out until there's measured data to show, and
   * the page leaves the band out with it.
   */
  results?: CaseStudyResults;
  /** "My role": a sentence on it, then what it held. The title is `role`. */
  roleDetail: {
    intro: string;
    responsibilities: string[];
  };
}

/**
 * One case study: the single source for its card on Home and Work, its links
 * from About, its Markdown twins and its own page. The card's fields come
 * from CaseStudyCard's `CaseStudy`, apart from `href`, which the registry
 * derives from the slug, so no file can link anywhere else.
 */
export interface CaseStudyContent extends Omit<CaseStudy, 'href'> {
  /**
   * The synopsis of the whole case study: the challenge, the role, the
   * approach, the process and the outcome. Work's cards and the page's own
   * "Key points" disclosure both show them.
   */
  keyPoints: string[];
  page: CaseStudyPage;
  slug: CaseStudySlug;
}

/** A case study with its page's `href`, as the registry gives it. */
export interface CaseStudyEntry extends CaseStudyContent {
  href: `/work/case-studies/${CaseStudySlug}`;
}
