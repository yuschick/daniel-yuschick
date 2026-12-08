import type { Appearance, AppearanceWithTalk } from '@portfolio-content/events';
import type { SectionAction } from '@portfolio-patterns/SectionHeader';

export interface SpeakingContentProps {
  /** Up to three past appearances, newest first, for "Recently". */
  recent: AppearanceWithTalk[];
  /** "All talks and events", in the "Recently" panel's header. */
  recentAction: SectionAction;
  /** The stage photo beside "Recently". */
  stagePhoto: NonNullable<Appearance['image']>;
  /** The next appearance, when one is booked: the ticket is left out otherwise (D12). */
  upcoming?: AppearanceWithTalk;
}
