import type { Appearance, Talk } from '@portfolio-content/events';

export interface EventTicketProps {
  /** An upcoming appearance, from `getUpcoming` or `listUpcoming` (D12, speaking D13). */
  appearance: Appearance;
  talk: Talk;
}
