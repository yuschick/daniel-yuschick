import { speaking } from '@portfolio-content/speaking';
import { PageMain } from '@portfolio-patterns/PageMain';
import { PastEvents } from '@portfolio-patterns/PastEvents';
import { Section } from '@portfolio-patterns/Section';
import { SpeakingIntro } from '@portfolio-patterns/SpeakingIntro';
import { UpcomingEvents } from '@portfolio-patterns/UpcomingEvents';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'speaking' });

/**
 * Speaking: how and what Daniel speaks about, where he has spoken, a way to
 * book him, the next talks and every past one (speaking, The page).
 */
export default function Speaking() {
  const { intro, invite, pastEvents, stats, topics, upcoming } = speaking;

  return (
    <PageMain>
      <SpeakingIntro
        intro={intro}
        invite={invite}
        stats={stats}
        topics={topics}
      />
      {upcoming.appearances.length > 0 && (
        <Section id={upcoming.id} title={upcoming.title}>
          <UpcomingEvents appearances={upcoming.appearances} />
        </Section>
      )}
      <Section id={pastEvents.id} title={pastEvents.title}>
        <PastEvents years={pastEvents.years} />
      </Section>
    </PageMain>
  );
}
