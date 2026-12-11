export interface CaseStudy {
  /** The case study's page. */
  href: string;
  /**
   * The case study's key points, shown in a "Key points" disclosure. Left
   * out, the card has no disclosure, as on Home (work D7).
   */
  keyPoints?: string[];
  /** The organisation, which is the card's heading. */
  organisation: string;
  /** The measurable results, as one line. */
  outcomes: string;
  /** Daniel's role there. */
  role: string;
  summary: string;
}

export interface CaseStudyCardProps {
  caseStudy: CaseStudy;
}
