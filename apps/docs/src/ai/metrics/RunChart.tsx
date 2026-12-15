import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TooltipContentProps } from 'recharts';

import type { ChartPoint } from './chart';
import { CHART_COLORS, CHART_HEIGHT, findDayTicks } from './chart';
import { ChartTooltip } from './ChartTooltip';
import { formatCount, formatDay } from './format';
import styles from './metrics.module.css';

export interface RunChartProps {
  /** Read with the title, for the chart's accessible description. */
  description: string;
  /** Oldest first. */
  points: ChartPoint[];
  title: string;
  valueLabel: string;
}

/**
 * A count for each run, as columns no wider than 24px, so a skill's runs read
 * left to right as it was used.
 */
export const RunChart = function RunChart({
  description,
  points,
  title,
  valueLabel,
}: RunChartProps) {
  const dayTicks = findDayTicks(points);

  const renderTooltip = ({ active, payload }: TooltipContentProps) => {
    // Recharts types the hovered datum as any; ChartTooltip narrows it.
    const datum: unknown = payload[0]?.payload;
    return (
      <ChartTooltip
        datum={datum}
        formatValue={formatCount}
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
        <BarChart
          barCategoryGap={2}
          data={points}
          desc={description}
          margin={{ bottom: 0, left: 0, right: 16, top: 8 }}
          title={title}
        >
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis
            axisLine={{ stroke: CHART_COLORS.grid }}
            dataKey="order"
            minTickGap={16}
            tick={{ fill: CHART_COLORS.text }}
            tickFormatter={formatTick}
            tickLine={false}
            ticks={dayTicks}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tick={{ fill: CHART_COLORS.text }}
            tickFormatter={formatCount}
            tickLine={false}
            width={48}
          />
          <Tooltip
            content={renderTooltip}
            cursor={{ fill: CHART_COLORS.wash }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="value"
            fill={CHART_COLORS.mark}
            isAnimationActive={false}
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  );
};
