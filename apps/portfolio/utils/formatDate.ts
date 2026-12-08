/** English month abbreviations, so every environment formats a date alike (D7). */
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export type DateStyle = 'day' | 'medium' | 'monthYear' | 'numeric';

export interface FormatDateOptions {
  /** An ISO 8601 date, such as `2026-10-14`. */
  iso: string;
  /** `numeric` 14.10.2026, `medium` 14 Oct 2026, `day` 14, `monthYear` Oct 2026. */
  style: DateStyle;
}

/**
 * Formats an ISO date for display from its UTC parts, with no `Intl`, so the
 * server, every client and the tests agree (home-sections D7).
 *
 * @returns The display string for `style`.
 */
export function formatDate({ iso, style }: FormatDateOptions): string {
  const date = new Date(iso);
  const day = String(date.getUTCDate());
  const monthIndex = date.getUTCMonth();
  const month = MONTHS[monthIndex] ?? '';
  const year = String(date.getUTCFullYear());

  switch (style) {
    case 'day':
      return day;
    case 'medium':
      return `${day} ${month} ${year}`;
    case 'monthYear':
      return `${month} ${year}`;
    case 'numeric':
      return `${day.padStart(2, '0')}.${String(monthIndex + 1).padStart(2, '0')}.${year}`;
  }
}
