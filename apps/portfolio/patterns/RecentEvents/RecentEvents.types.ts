import type { AppearanceWithTalk } from '@portfolio-content/events';
import type { SectionAction } from '@portfolio-patterns/SectionHeader';

export interface RecentEventsProps {
  /** The "see all" link in the panel's header, when there is one. */
  action?: SectionAction;
  /** Newest first: from `getRecent` on Home, one year's on Speaking (D12, speaking D15). */
  appearances: AppearanceWithTalk[];
  /** The panel's `h3`: "Recently", or a year. */
  title: string;
}
