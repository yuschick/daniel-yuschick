import type { EventRowProps } from './EventRow.types';

// STUB: replaced by the build (home-sections, EventRow).
export const EventRow = function EventRow({ appearance }: EventRowProps) {
  return <li>{appearance.event.name}</li>;
};
