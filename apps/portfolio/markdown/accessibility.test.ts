import { accessibility } from '@portfolio-content/accessibility';
import { contactHref } from '@portfolio-content/contact-subjects';
import { describe, expect, it } from 'vitest';

import { renderAccessibility } from './accessibility';
import { escapeMarkdown } from './escapeMarkdown';
import { absoluteUrl } from './link';

const markdown = renderAccessibility();

/** Every line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

describe('renderAccessibility', () => {
  it('has the page outline: the title as the one h1, and no other heading', () => {
    expect(headings).toEqual([`# ${escapeMarkdown(accessibility.title)}`]);
  });

  it('keeps the title in its source case', () => {
    expect(markdown.startsWith('# Everyone’s invited\n')).toBe(true);
  });

  it('holds the eyebrow and the lede as paragraphs, after the title', () => {
    const blocks = markdown.split('\n\n');

    expect(blocks.indexOf(escapeMarkdown(accessibility.eyebrow))).toBe(1);
    expect(blocks.indexOf(escapeMarkdown(accessibility.lede))).toBe(2);
  });

  it('holds one paragraph per body entry, in order', () => {
    const blocks = markdown.split('\n\n');
    const positions = accessibility.body.map((paragraph) => {
      const [first] = paragraph;

      return blocks.findIndex(
        (block) =>
          first?.kind === 'text' &&
          block.startsWith(escapeMarkdown(first.text)),
      );
    });

    expect(positions).toEqual([3, 4, 5]);
    expect(blocks).toHaveLength(6);
  });

  it('holds every segment, with each link absolute', () => {
    for (const segment of accessibility.body.flat()) {
      if (segment.kind === 'link') {
        expect(markdown).toContain(
          `[${escapeMarkdown(segment.label)}](${absoluteUrl({ href: segment.href })})`,
        );
      } else {
        expect(markdown).toContain(escapeMarkdown(segment.text));
      }
    }
  });

  it('links the Contact page with its subject (contact D8)', () => {
    expect(markdown).toContain(
      `[email me](${absoluteUrl({ href: contactHref({ subject: 'accessibility' }) })})`,
    );
  });

  it('ends with one newline', () => {
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
