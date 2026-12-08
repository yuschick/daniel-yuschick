import type { Appearance, Talk } from '@portfolio-content/events';

export interface EventTicketProps {
  /** The upcoming appearance, from `getUpcoming` (D12). */
  appearance: Appearance;
  talk: Talk;
}
