import type { RecentEventsProps } from './RecentEvents.types';

// STUB: replaced by the build (home-sections, RecentEvents).
export const RecentEvents = function RecentEvents({
  appearances,
}: RecentEventsProps) {
  return (
    <ul role="list">
      {appearances.map(({ appearance }) => (
        <li key={appearance.id}>{appearance.event.name}</li>
      ))}
    </ul>
  );
};
