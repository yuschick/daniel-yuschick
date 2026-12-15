/*
 * What every chart on the Metrics page shares. Recharts draws SVG and takes
 * colors as props, so the tokens arrive as custom properties.
 */

/** One mark: a pull request or a run, placed by its order in the log. */
export interface ChartPoint {
  /** ISO time, for the axis and the tooltip. */
  at: string;
  /** What the point is, such as a branch or a component. */
  detail: string;
  order: number;
  value: number;
}

export const CHART_COLORS = {
  /** Hover's vertical hairline. */
  cursor: 'var(--dy-color-border-default)',
  grid: 'var(--dy-color-border-subtle)',
  /*
   * There are no categorical data tokens yet, so each chart plots one series
   * in the one hue verified at 3:1 on both page surfaces, in both themes.
   */
  mark: 'var(--dy-color-surface-action-brand-default)',
  /** The ring that keeps a marker apart from the line it sits on. */
  surface: 'var(--dy-color-surface-page)',
  text: 'var(--dy-color-text-subtle)',
  /** The hovered column's band. */
  wash: 'var(--dy-color-surface-sunken)',
} as const;

export const CHART_HEIGHT = 240;

/** The first point of each day, so the axis names days, not every point. */
export function findDayTicks(points: ChartPoint[]) {
  const ticks: number[] = [];
  let previousDay = '';
  for (const point of points) {
    const day = point.at.slice(0, 10);
    if (day !== previousDay) {
      ticks.push(point.order);
      previousDay = day;
    }
  }
  return ticks;
}

export function isChartPoint(value: unknown): value is ChartPoint {
  return (
    typeof value === 'object' &&
    value !== null &&
    'at' in value &&
    'detail' in value &&
    'value' in value
  );
}
