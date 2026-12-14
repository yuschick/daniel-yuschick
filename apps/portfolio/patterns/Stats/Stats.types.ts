/** One figure and its label, such as 43 "Talks" (speaking D2). */
export interface Stat {
  /**
   * Where a change started, such as "1" for 1 → 3 platforms. The arrow is
   * hidden from assistive technology, which reads "1 to 3" (case-study D8).
   */
  from?: string;
  /** In sentence case: CSS uppercases it (A11Y-15). */
  label: string;
  /** A count, or a figure as written, such as "75+" or "3×". */
  value: number | string;
}

export interface StatsProps {
  /** The inverse appearance, for stats on a brand fill (PROP-03). */
  isInverse?: boolean;
  /**
   * Whether the stats share the full width as equal columns, stacking once
   * they stop fitting. Left out, they're a centered, content-sized row.
   */
  isStretched?: boolean;
  /** In page order. */
  stats: Stat[];
}
