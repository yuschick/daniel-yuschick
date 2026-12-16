import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';

import type { ChartPoint } from './chart';
import { CHART_COLORS, CHART_HEIGHT, findDayTicks } from './chart';
import { ChartTooltip } from './ChartTooltip';
import { formatDay } from './format';
import styles from './metrics.module.css';

export interface TrendChartProps {
  /** Read with the title, for the chart's accessible description. */
  description: string;
  formatValue: (value: number) => string;
  /** In the order they were logged. */
  points: ChartPoint[];
  title: string;
  /** `[0, 1]` for a rate. Counts start at zero and grow to fit. */
  valueDomain?: [number, number];
  valueLabel: string;
}

/**
 * One measure over the pull requests, as a 2px line. A point is a pull
 * request, so a day with several merges spreads across the axis.
 */
export const TrendChart = function TrendChart({
  description,
  formatValue,
  points,
  title,
  valueDomain,
  valueLabel,
}: TrendChartProps) {
  const dayTicks = findDayTicks(points);
  // With only a point or two there's no line to see, so each one gets a dot.
  const isSparse = points.length < 3;

  const renderTooltip = ({ active, payload }: TooltipContentProps) => {
    // Recharts types the hovered datum as any; ChartTooltip narrows it.
    const datum: unknown = payload[0]?.payload;
    return (
      <ChartTooltip
        datum={datum}
        formatValue={formatValue}
        isActive={active}
        valueLabel={valueLabel}
      />
    );
  };

  const formatTick = (order: number) => {
    const point = points.find((candidate) => candidate.order === order);
    return point ? formatDay(point.at) : '';
  };

  return (
    <figure className={styles.chart}>
      <figcaption className={styles['chart-title']}>{title}</figcaption>
      <ResponsiveContainer height={CHART_HEIGHT} width="100%">
        <LineChart
          data={points}
          desc={description}
          margin={{ bottom: 0, left: 0, right: 16, top: 8 }}
          title={title}
        >
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis
            axisLine={{ stroke: CHART_COLORS.grid }}
            dataKey="order"
            domain={['dataMin', 'dataMax']}
            minTickGap={16}
            tick={{ fill: CHART_COLORS.text }}
            tickFormatter={formatTick}
            tickLine={false}
            ticks={dayTicks}
            type="number"
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            domain={valueDomain ?? [0, 'auto']}
            tick={{ fill: CHART_COLORS.text }}
            tickFormatter={formatValue}
            tickLine={false}
            width={48}
          />
          <Tooltip
            content={renderTooltip}
            cursor={{ stroke: CHART_COLORS.cursor, strokeWidth: 1 }}
            isAnimationActive={false}
          />
          <Line
            activeDot={{
              fill: CHART_COLORS.mark,
              r: 5,
              stroke: CHART_COLORS.surface,
              strokeWidth: 2,
            }}
            dataKey="value"
            dot={
              isSparse
                ? {
                    fill: CHART_COLORS.mark,
                    r: 4,
                    stroke: CHART_COLORS.surface,
                    strokeWidth: 2,
                  }
                : false
            }
            isAnimationActive={false}
            stroke={CHART_COLORS.mark}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            type="linear"
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
};
