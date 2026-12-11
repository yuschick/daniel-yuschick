import { eventLabels } from '@portfolio-content/events';
import { speaking } from '@portfolio-content/speaking';
import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';
import { absoluteUrl } from './link';
import { renderSpeaking } from './speaking';

const markdown = renderSpeaking();

/** Every line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

const blocks = markdown.split('\n\n');

const { intro, invite, pastEvents, stats, topics, upcoming } = speaking;

const pastAppearances = pastEvents.years.flatMap(
  ({ appearances }) => appearances,
);

describe('renderSpeaking', () => {
  it('mirrors the page outline: one #, a ## per band, ### beneath them', () => {
    expect(headings[0]).toBe(`# ${escapeMarkdown(intro.title)}`);
    expect(headings.filter((line) => line.startsWith('# '))).toHaveLength(1);
    expect(
      headings
        .filter((line) => line.startsWith('## '))
        .map((line) => line.slice(3)),
    ).toEqual(
      [
        topics.title,
        ...(upcoming.appearances.length > 0 ? [upcoming.title] : []),
        pastEvents.title,
      ].map((text) => escapeMarkdown(text)),
    );
    expect(headings.every((line) => /^#{1,3} /.test(line))).toBe(true);
  });

  it('holds the eyebrow, the lede and each pitch paragraph, in order', () => {
    expect(blocks).toContain(escapeMarkdown(intro.eyebrow));
    expect(blocks).toContain(escapeMarkdown(intro.lede));

    const positions = intro.pitch.map((pitchParagraph) =>
      blocks.findIndex((block) =>
        block.startsWith(escapeMarkdown(pitchParagraph[0]?.text ?? '')),
      ),
    );

    expect(positions.every((position) => position > 0)).toBe(true);
    expect([...positions].sort((first, second) => first - second)).toEqual(
      positions,
    );
  });

  it('lists each stat as the page reads it, the count then the label', () => {
    for (const { label, value } of stats) {
      expect(markdown).toContain(
        `\n- ${String(value)} ${escapeMarkdown(label)}`,
      );
    }
  });

  it('renders each topic as a ### with its description', () => {
    expect(blocks).toContain(escapeMarkdown(topics.description));

    for (const topic of topics.topics) {
      expect(headings).toContain(`### ${escapeMarkdown(topic.title)}`);
      expect(blocks).toContain(escapeMarkdown(topic.description));
    }
  });

  it('renders the invite as a link before the topics', () => {
    const inviteLink = `[${escapeMarkdown(invite.label)}](${absoluteUrl({ href: invite.href })})`;

    expect(markdown).toContain(inviteLink);
    expect(markdown.indexOf(inviteLink)).toBeLessThan(
      markdown.indexOf(`## ${escapeMarkdown(topics.title)}`),
    );
  });

  it('renders each upcoming talk as a ### with its links', () => {
    for (const { appearance, talk } of upcoming.appearances) {
      expect(headings).toContain(`### ${escapeMarkdown(talk.title)}`);

      if (appearance.ticketsHref) {
        expect(markdown).toContain(
          `[${eventLabels.getTickets}](${absoluteUrl({ href: appearance.ticketsHref })})`,
        );
      }

      if (appearance.event.href) {
        expect(markdown).toContain(
          `[${eventLabels.visit}](${absoluteUrl({ href: appearance.event.href })})`,
        );
      }
    }
  });

  it('renders each year as a ### and every past appearance with its links', () => {
    for (const { year } of pastEvents.years) {
      expect(headings).toContain(`### ${String(year)}`);
    }

    expect(pastAppearances.length).toBeGreaterThan(0);

    for (const { appearance, talk } of pastAppearances) {
      expect(markdown).toContain(escapeMarkdown(appearance.event.name));
      expect(markdown).toContain(escapeMarkdown(talk.title));

      if (appearance.videoHref) {
        expect(markdown).toContain(
          `[${eventLabels.watch}](${absoluteUrl({ href: appearance.videoHref })})`,
        );
      }

      if (appearance.slides) {
        expect(markdown).toContain(
          `[${eventLabels.slides}](${absoluteUrl({ href: appearance.slides.href })})`,
        );
      }
    }
  });

  it('has no decoration and ends with one newline', () => {
    expect(markdown).not.toMatch(/\n{3,}/);
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
