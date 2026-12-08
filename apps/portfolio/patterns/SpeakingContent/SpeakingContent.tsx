import type { SpeakingContentProps } from './SpeakingContent.types';

// STUB: replaced by the build (home-sections, RecentEvents: Layout (Speaking)).
export const SpeakingContent = function SpeakingContent({
  recent,
}: SpeakingContentProps) {
  return <p>{recent.length}</p>;
};
