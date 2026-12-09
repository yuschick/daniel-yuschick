import type { AppearanceWithTalk } from '@portfolio-content/events';

export interface UpcomingEventsProps {
  /** From `listUpcoming`, soonest first: at least one (speaking D13). */
  appearances: AppearanceWithTalk[];
}
