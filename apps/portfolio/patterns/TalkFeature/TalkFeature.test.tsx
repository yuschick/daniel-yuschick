import { getLatestRecording, talks } from '@portfolio-content/events';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TalkFeature } from './TalkFeature';

describe('TalkFeature', () => {
  it('names the talk and links its recording, with a decorative photo (article D22)', () => {
    const appearance = getLatestRecording({
      now: new Date('2026-12-13T12:00:00Z'),
      talkId: 'building-better-components',
    });

    if (!appearance) {
      throw new Error('The talk has no recording.');
    }

    const { container } = render(
      <TalkFeature appearance={appearance} talk={talks[appearance.talkId]} />,
    );

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: talks[appearance.talkId].title,
      }),
    ).toBeDefined();
    expect(
      screen
        .getByRole('link', { name: 'Watch on YouTube' })
        .getAttribute('href'),
    ).toBe(appearance.videoHref);
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
  });
});
