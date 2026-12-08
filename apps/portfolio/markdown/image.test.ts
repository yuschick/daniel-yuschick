import { describe, expect, it } from 'vitest';

import { image } from './image';

describe('image', () => {
  it('renders an image with an absolute source', () => {
    expect(
      image({ alt: 'A headshot.', src: '/_next/static/media/a.jpg' }),
    ).toBe(
      '![A headshot.](https://danielyuschick.com/_next/static/media/a.jpg)',
    );
  });

  it('escapes its alt text', () => {
    expect(image({ alt: 'A [b]', src: 'https://example.com/c.png' })).toBe(
      '![A \\[b\\]](https://example.com/c.png)',
    );
  });
});
