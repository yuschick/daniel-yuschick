import type { CaseStudy } from '@portfolio-patterns/CaseStudyCard/CaseStudyCard.types';
import type { FigureContent } from '@portfolio-patterns/Figure/Figure.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';
import type { Stat } from '@portfolio-patterns/Stats/Stats.types';

/** Each case study's slug: its file's name, and its page's last URL segment. */
export type CaseStudySlug = 'op-pohjola' | 'portfolio' | 'posti';

/**
 * An image on a case study's page. Its `src` is an import from
 * `assets/case-studies/`, and its `alt` is required with it (A11Y-04).
 */
export type CaseStudyFigure = FigureContent;

/** One measured result, such as 48 "On-time sprint releases". */
export type CaseStudyStat = Stat;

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
    /** A count, such as "2–3", with a short qualifier where one helps. */
    teamSize: string;
    technologies: string[];
    timeline: string;
  };
  /** "The challenge": the state of things before. */
  challenge: ProseParagraph[];
  /**
   * The images after "The approach": one spans the column, and several share
   * it as a grid. Left out until there's one to show, and the page leaves
   * them out too (case-study D5).
   */
  figures?: CaseStudyFigure[];
  /** The image under the intro, left out in the same way. */
  hero?: CaseStudyFigure;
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
 * from CaseStudyCard's `CaseStudy`, apart from `href` and `cover`, which the
 * registry derives from the slug and the page's hero, so no file can link
 * anywhere else or show a different image.
 */
export interface CaseStudyContent extends Omit<CaseStudy, 'cover' | 'href'> {
  /**
   * The synopsis of the whole case study: the challenge, the role, the
   * approach, the process and the outcome. Work's cards and the page's own
   * "TL;DR" disclosure both show them.
   */
  keyPoints: string[];
  page: CaseStudyPage;
  slug: CaseStudySlug;
}

/** A case study with its card's `cover` and its page's `href`, as the registry gives it. */
export interface CaseStudyEntry extends CaseStudyContent {
  cover?: CaseStudy['cover'];
  href: `/work/case-studies/${CaseStudySlug}`;
}
