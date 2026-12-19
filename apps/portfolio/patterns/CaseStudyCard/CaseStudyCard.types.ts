import type { ImageSource } from '@portfolio-utils/imageSource';
import type { ReactNode } from 'react';

export interface CaseStudy {
  /**
   * The case study's hero, left out until it has one. The page describes it;
   * the card's title names it, so here it's decorative (`alt=""`).
   */
  cover?: ImageSource;
  /** The case study's page. */
  href: string;
  /** The organization, which is the card's heading. */
  organization: string;
  /** The measurable results, each one phrase; the card joins them into one line, and leaves the line out when there are none. */
  outcomes: string[];
  /** Daniel's role there. */
  role: string;
  summary: string;
}

export interface CaseStudyCardProps {
  caseStudy: CaseStudy;
  /**
   * More content after the outcomes, such as Work's "TL;DR" disclosure.
   * It sits under a divider (work D7). Left out, the card is as Home has it.
   */
  children?: ReactNode;
}
