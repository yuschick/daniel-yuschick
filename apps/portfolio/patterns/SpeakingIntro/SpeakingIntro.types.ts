import type { SpeakingPageContent } from '@portfolio-content/speaking';

export interface SpeakingIntroProps {
  /** The eyebrow, `h1`, lede and pitch. */
  intro: SpeakingPageContent['intro'];
  /** The call to action under the stats (D20). */
  invite: SpeakingPageContent['invite'];
  /** The counts, in page order. */
  stats: SpeakingPageContent['stats'];
  /** "What I talk about" and its topics. */
  topics: SpeakingPageContent['topics'];
}
