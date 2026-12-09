import type { AppearanceYear } from '@portfolio-content/events';

export interface PastEventsProps {
  /** From `groupPastByYear`, newest year first (speaking D15). */
  years: AppearanceYear[];
}
