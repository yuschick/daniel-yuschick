import { describe, expect, it } from 'vitest';

import { embedUrl } from './embedUrl';

const href = 'https://codepen.io/someone/pen/abc';

describe('embedUrl', () => {
  it("is the pen's result, or the video without tracking (article D21)", () => {
    expect(embedUrl({ href, provider: 'codepen' })).toBe(
      'https://codepen.io/someone/embed/abc?default-tab=result',
    );
    expect(embedUrl({ href: 'https://vimeo.com/123', provider: 'vimeo' })).toBe(
      'https://player.vimeo.com/video/123?dnt=1',
    );
  });
});
