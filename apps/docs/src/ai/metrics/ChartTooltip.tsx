import { isChartPoint } from './chart';
import { formatDateTime } from './format';
import styles from './metrics.module.css';

export interface ChartTooltipProps {
  /** Recharts' hovered datum, which it types as any. */
  datum: unknown;
  formatValue: (value: number) => string;
  isActive: boolean;
  /** What the value measures, such as "Rules met". */
  valueLabel: string;
}

/**
 * The hovered point: its value first and strongest, then what it is and when.
 * It only repeats what the table view holds, so nothing is read only here.
 */
export const ChartTooltip = function ChartTooltip({
  datum,
  formatValue,
  isActive,
  valueLabel,
}: ChartTooltipProps) {
  if (!isActive || !isChartPoint(datum)) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <p className={styles['tooltip-value']}>
        <span aria-hidden="true" className={styles['tooltip-key']} />
        {formatValue(datum.value)}{' '}
        <span className={styles['tooltip-label']}>{valueLabel}</span>
      </p>
      <p className={styles['tooltip-detail']}>{datum.detail}</p>
      <p className={styles['tooltip-detail']}>{formatDateTime(datum.at)}</p>
    </div>
  );
};
