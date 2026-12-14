export interface KeyPointsProps {
  /** What the points are about, such as "Posti". It names the summary, whose label repeats. */
  context?: string;
  /** The points, in order, as plain text. */
  items: string[];
}
