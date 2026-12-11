import type { ReactNode } from 'react';

export interface CaseStudy {
  /** The case study's page. */
  href: string;
  /** The organization, which is the card's heading. */
  organization: string;
  /** The measurable results, each one phrase; the card joins them into one line. */
  outcomes: string[];
  /** Daniel's role there. */
  role: string;
  summary: string;
}

export interface CaseStudyCardProps {
  caseStudy: CaseStudy;
  /**
   * More content after the outcomes, such as Work's "Key points" disclosure.
   * It's pinned to the content's end, so it lines up across a row of cards
   * (work D7). Left out, the card is as Home has it.
   */
  children?: ReactNode;
}
