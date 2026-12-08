import { describe, expect, it } from 'vitest';

import { isOtherSite } from './isOtherSite';

describe('isOtherSite', () => {
  it.each([
    'https://www.linkedin.com/in/danielyuschick',
    'https://github.com/yuschick',
    'HTTP://example.com',
    '//example.com/work',
  ])('treats %s as another site', (href) => {
    expect(isOtherSite(href)).toBe(true);
  });

  it.each(['mailto:hello@example.com', '/rss.xml', '/media-kit', '/', '#main'])(
    'treats %s as this site or the mail client',
    (href) => {
      expect(isOtherSite(href)).toBe(false);
    },
  );
});
