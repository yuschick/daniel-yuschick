import type { Appearance, Talk } from '@portfolio-content/events';
import type { SectionAction } from '@portfolio-patterns/SectionHeader';

export interface RecentEventsProps {
  /** The "see all" link in the panel's header. */
  action: SectionAction;
  /** From `getRecent({ now, count: 3 })` (D12), newest first. */
  appearances: { appearance: Appearance; talk: Talk }[];
}
