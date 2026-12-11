export interface OutcomesLineOptions {
  /** The measurable results, each one phrase. */
  outcomes: string[];
}

/**
 * The outcomes as the card's one line, joined by middle dots, which the
 * Markdown twins write the same way (home-sections, CaseStudyCard).
 *
 * @returns The line: "2 major versions · 48 sprint releases".
 */
export function outcomesLine({ outcomes }: OutcomesLineOptions): string {
  return outcomes.join(' · ');
}
