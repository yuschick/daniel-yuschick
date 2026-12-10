import { mediaKit } from '@portfolio-content/media-kit';
import { formatTextCount } from '@portfolio-utils/countText';
import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';
import { absoluteUrl } from './link';
import { renderMediaKit } from './media-kit';

const markdown = renderMediaKit();

/** Every line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

const sections = [
  mediaKit.headshots,
  mediaKit.bios,
  mediaKit.logoMarks,
  mediaKit.profiles,
];

describe('renderMediaKit', () => {
  it('has the page outline: one h1, four h2s and six h3s, in order (D3)', () => {
    expect(headings).toEqual([
      '# Could have been an email',
      '## Headshots',
      '### Official headshot',
      '### Background removed',
      '## Bios',
      '### Short bio',
      '### Regular bio',
      '## Logo mark',
      '### For light backgrounds',
      '### For dark backgrounds',
      '## Pronouns and profiles',
    ]);
  });

  it('holds the eyebrow and the lede as paragraphs, after the title', () => {
    const blocks = markdown.split('\n\n');

    expect(blocks.indexOf(escapeMarkdown(mediaKit.eyebrow))).toBe(1);
    expect(blocks.indexOf(escapeMarkdown(mediaKit.lede))).toBe(2);
  });

  it("holds every section's description", () => {
    for (const { description } of sections) {
      expect(markdown).toContain(`\n\n${escapeMarkdown(description)}\n\n`);
    }
  });

  it('holds each headshot: its subtitle, alt text and absolute download', () => {
    for (const { alt, image, label, subtitle } of mediaKit.headshots.items) {
      expect(markdown).toContain(escapeMarkdown(subtitle));
      expect(markdown).toContain(
        `${escapeMarkdown('Suggested alt text:')} ${escapeMarkdown(alt)}`,
      );
      expect(markdown).toContain(
        `[${escapeMarkdown(label)}](${absoluteUrl({ href: image.src })})`,
      );
    }
  });

  it('holds each bio with its derived counts (D5)', () => {
    for (const { text } of mediaKit.bios.items) {
      expect(markdown).toContain(escapeMarkdown(formatTextCount({ text })));
      expect(markdown).toContain(escapeMarkdown(text));
    }
  });

  it('holds each logo download, absolute', () => {
    for (const { image, label } of mediaKit.logoMarks.items) {
      expect(markdown).toContain(
        `[${escapeMarkdown(label)}](${absoluteUrl({ href: image.src })})`,
      );
    }
  });

  it('lists the pronouns and each profile as a link', () => {
    expect(markdown).toContain('- Pronouns: He / Him');
    expect(markdown).toContain(
      '- LinkedIn: [linkedin.com/in/danielyuschick](https://www.linkedin.com/in/danielyuschick)',
    );
    expect(markdown).toContain(
      '- GitHub: [github.com/yuschick](https://github.com/yuschick)',
    );
  });

  it('ends with one newline', () => {
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
