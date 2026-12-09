/** One count and its label, such as 43 "Talks" (speaking D2). */
export interface SpeakingStat {
  /** In sentence case: CSS uppercases it (A11Y-15). */
  label: string;
  value: number;
}

export interface SpeakingStatsProps {
  /** In page order, from `getSpeakingStats`. */
  stats: SpeakingStat[];
}
