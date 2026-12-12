import { about } from '@portfolio-content/about';
import { describe, expect, it } from 'vitest';

import { renderAbout } from './about';
import { escapeMarkdown } from './escapeMarkdown';
import { absoluteUrl } from './link';

const markdown = renderAbout();

/** Every line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

describe('renderAbout', () => {
  it('has the page outline: the title as h1, then Materials and Pronouns and profiles as h2s', () => {
    expect(headings).toEqual([
      `# ${escapeMarkdown(about.title)}`,
      `## ${escapeMarkdown(about.materials.title)}`,
      `## ${escapeMarkdown(about.profiles.title)}`,
    ]);
  });

  it('keeps the title in its source case', () => {
    expect(markdown.startsWith("# Hey y'all\n")).toBe(true);
  });

  it("holds the eyebrow, the lede and both asides' descriptions as paragraphs", () => {
    const blocks = markdown.split('\n\n');

    expect(blocks).toContain(escapeMarkdown(about.eyebrow));
    expect(blocks).toContain(escapeMarkdown(about.lede));
    expect(blocks).toContain(escapeMarkdown(about.materials.description));
    expect(blocks).toContain(escapeMarkdown(about.profiles.description));
  });

  it('holds one paragraph per bio entry, in order', () => {
    const blocks = markdown.split('\n\n');
    const positions = about.bio.map((paragraph) =>
      blocks.findIndex((block) =>
        block.startsWith(escapeMarkdown(paragraph[0]?.text ?? '')),
      ),
    );

    expect(positions.every((position) => position > 0)).toBe(true);
    expect([...positions].sort((first, second) => first - second)).toEqual(
      positions,
    );
  });

  it('holds every segment, with each link absolute', () => {
    for (const segment of about.bio.flat()) {
      if (segment.kind === 'link') {
        expect(markdown).toContain(
          `[${escapeMarkdown(segment.label)}](${absoluteUrl({ href: segment.href })})`,
        );
      } else if (segment.kind === 'emphasis') {
        expect(markdown).toContain(`*${escapeMarkdown(segment.text)}*`);
      } else {
        expect(markdown).toContain(escapeMarkdown(segment.text));
      }
    }
  });

  it('lists every Materials item as an absolute link with its visible label', () => {
    for (const item of about.materials.items) {
      expect(markdown).toContain(
        `- [${escapeMarkdown(item.label)}](${absoluteUrl({ href: item.href })})`,
      );
    }
  });

  it('lists every profile after Materials, each link absolute', () => {
    expect(markdown).toContain(`- ${escapeMarkdown('Pronouns')}: `);
    expect(markdown.indexOf('## Pronouns and profiles')).toBeGreaterThan(
      markdown.indexOf('## Materials'),
    );

    for (const { href, value } of about.profiles.items) {
      expect(markdown).toContain(
        href === undefined
          ? escapeMarkdown(value)
          : `[${escapeMarkdown(value)}](${absoluteUrl({ href })})`,
      );
    }
  });

  it('ends with one newline', () => {
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
