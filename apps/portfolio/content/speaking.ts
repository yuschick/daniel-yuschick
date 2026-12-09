import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';
import type { Service } from '@portfolio-patterns/ServiceItem/ServiceItem.types';
import type { SpeakingStat } from '@portfolio-patterns/SpeakingStats/SpeakingStats.types';

import {
  type AppearanceWithTalk,
  type AppearanceYear,
  BUILD_DATE,
  getSpeakingStats,
  groupPastByYear,
  listUpcoming,
  withTalk,
} from './events';
import type { HomeSection } from './home';
import { CONTACT_HREF } from './site';

/** Everything Speaking shows, which the page and its Markdown twin both read (speaking D1). */
export interface SpeakingPageContent {
  intro: PageIntroContent & { pitch: ProseParagraph[] };
  /** The brand Section's header fields. */
  invite: HomeSection;
  pastEvents: HomeSection & { years: AppearanceYear[] };
  stats: SpeakingStat[];
  topics: {
    description: string;
    id: string;
    title: string;
    topics: Service[];
  };
  upcoming: HomeSection & { appearances: AppearanceWithTalk[] };
}

/** The counts, derived from `events.ts` (speaking D2). */
const stats = getSpeakingStats({ now: BUILD_DATE });

/**
 * Speaking's copy, exactly as typed in Figma, apostrophes included (speaking,
 * Content). The stats, the upcoming talks and the past years derive from
 * `events.ts` with the build date (D18).
 */
export const speaking = {
  intro: {
    eyebrow: 'Speaking',
    lede: "I've been teaching people to build for the web since 2015, first in bootcamp classrooms and meetups, now on conference stages.",
    pitch: [
      [
        {
          kind: 'text',
          text: "Good talks and workshops work like good stories. There's a character with a problem, a world that gets in the way, and an ending that sticks. It's how I write, and it's how I speak.",
        },
      ],
      [
        {
          kind: 'text',
          text: "Every session is a labor of love: slides designed by hand, pre-recorded demos that work even when the event Wi-Fi doesn't, and real-world scenarios with takeaways your team can use the very next day (assuming it's not a weekend).",
        },
      ],
      [
        {
          kind: 'text',
          text: "From keynotes to technical deep dives and half-day workshops, I bring an entertaining, interactive story, hands-on practical insights and the expertise and professionalism your event deserves. Let's talk.",
        },
      ],
    ],
    title: 'Stories from the stage',
  },
  invite: {
    // `/contact` in Figma, "the eventual /contact page": CONTACT_HREF holds that switch (C1)
    action: { href: CONTACT_HREF, kind: 'ask', label: 'Get in touch' },
    background: 'brand',
    description:
      "Tell me the date, location, who's in the audience and how long the slot is, and I'll get back to you.",
    id: 'invite',
    title: 'Book me for your event',
  },
  pastEvents: {
    id: 'past-events',
    title: 'Past events',
    years: groupPastByYear({ now: BUILD_DATE }),
  },
  stats: [
    { label: 'Talks', value: stats.appearances },
    { label: 'Events', value: stats.events },
    { label: 'Countries', value: stats.countries },
  ],
  topics: {
    // A curly apostrophe, as typed in Figma (C4)
    description: 'The themes I’m most passionate about.',
    id: 'what-i-talk-about',
    title: 'What I talk about',
    topics: [
      {
        description:
          'Modern-day life is lived online. Accessibility is the difference between including or excluding people from that life. From ARIA Live Regions to Forced Colors Mode, every technical deep dive puts people first.',
        title: 'Accessibility',
      },
      {
        description:
          'As AI makes components cheap, resilient design systems require ever greater trust: not only from the community and its stakeholders, but their agents as well.',
        title: 'Design systems',
      },
      {
        description:
          'The frontend is fracturing, and browsers are providing more accessibility, performance and resiliency natively than ever before. But only if we know how to use it.',
        title: 'Modern HTML & CSS',
      },
    ],
  },
  upcoming: {
    appearances: listUpcoming({ now: BUILD_DATE }).map(withTalk),
    id: 'upcoming',
    title: 'Upcoming',
  },
} satisfies SpeakingPageContent;
