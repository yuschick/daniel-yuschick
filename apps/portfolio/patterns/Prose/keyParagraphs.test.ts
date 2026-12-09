import { about } from '@portfolio-content/about';
import { describe, expect, it } from 'vitest';

import { keyParagraphs } from './keyParagraphs';

describe('keyParagraphs', () => {
  it('keys a paragraph by its text and a segment by its kind and start', () => {
    expect(
      keyParagraphs({
        paragraphs: [
          [
            { kind: 'text', text: 'One ' },
            { href: '/two', kind: 'link', label: 'two' },
            { kind: 'emphasis', text: ' three' },
          ],
        ],
      }),
    ).toEqual([
      {
        key: 'One two three',
        segments: [
          { key: 'text:0', segment: { kind: 'text', text: 'One ' } },
          {
            key: 'link:4',
            segment: { href: '/two', kind: 'link', label: 'two' },
          },
          { key: 'emphasis:7', segment: { kind: 'emphasis', text: ' three' } },
        ],
      },
    ]);
  });

  it('keeps repeated text apart', () => {
    const [paragraph] = keyParagraphs({
      paragraphs: [
        [
          { kind: 'text', text: ' and ' },
          { kind: 'text', text: ' and ' },
        ],
      ],
    });

    expect(paragraph?.segments.map(({ key }) => key)).toEqual([
      'text:0',
      'text:5',
    ]);
  });

  it('gives every bio paragraph and segment a unique key', () => {
    const keyed = keyParagraphs({ paragraphs: about.bio });
    const paragraphKeys = keyed.map(({ key }) => key);

    expect(new Set(paragraphKeys).size).toBe(paragraphKeys.length);

    for (const { segments } of keyed) {
      const segmentKeys = segments.map(({ key }) => key);

      expect(new Set(segmentKeys).size).toBe(segmentKeys.length);
    }
  });
});
