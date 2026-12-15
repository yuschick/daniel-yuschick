/*
 * Every number and date on the Metrics page, written one way. Times are UTC,
 * the zone the records are written in, so the page reads the same anywhere.
 */

const dayFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const dateFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
});

const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  hourCycle: 'h23',
  minute: '2-digit',
  timeZone: 'UTC',
});

const percentFormat = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
  style: 'percent',
});

const costFormat = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  style: 'currency',
});

const compactFormat = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  notation: 'compact',
});

const countFormat = new Intl.NumberFormat('en-US');

/** `Dec 8` */
export function formatDay(isoTime: string) {
  return dayFormat.format(new Date(isoTime));
}

/** `Dec 8, 2026` */
export function formatDate(isoTime: string) {
  return dateFormat.format(new Date(isoTime));
}

/** `18:46 UTC`, or nothing for a record that kept only the date. */
export function formatTime(isoTime: string) {
  return isoTime.includes('T')
    ? `${timeFormat.format(new Date(isoTime))} UTC`
    : '';
}

/** `Dec 8, 2026, 18:46 UTC` */
export function formatDateTime(isoTime: string) {
  const time = formatTime(isoTime);
  return time === '' ? formatDate(isoTime) : `${formatDate(isoTime)}, ${time}`;
}

/** `86%`, or an en dash when there's nothing to measure. */
export function formatPercent(rate: number | null) {
  return rate === null ? '–' : percentFormat.format(rate);
}

/** `$0.65`, or an en dash when a model had no price. */
export function formatCost(costUSD: number | null) {
  return costUSD === null ? '–' : costFormat.format(costUSD);
}

/** `4.3M` */
export function formatCompact(count: number) {
  return compactFormat.format(count);
}

/** `1,284` */
export function formatCount(count: number) {
  return countFormat.format(count);
}

/** `4 min 5 s` */
export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60);
  if (minutes === 0) {
    return `${String(remainder)} s`;
  }
  return remainder === 0
    ? `${String(minutes)} min`
    : `${String(minutes)} min ${String(remainder)} s`;
}

/** `1 finding`, `6 findings` */
export function pluralize({
  count,
  plural,
  singular,
}: {
  count: number;
  plural: string;
  singular: string;
}) {
  return `${formatCount(count)} ${count === 1 ? singular : plural}`;
}

/** The middle value, or the mean of the middle two. */
export function median(values: number[]) {
  if (values.length === 0) {
    return null;
  }
  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  return sorted.length % 2 === 1
    ? upper
    : ((sorted[middle - 1] ?? 0) + upper) / 2;
}
