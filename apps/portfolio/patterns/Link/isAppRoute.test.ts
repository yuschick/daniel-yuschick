import { describe, expect, it } from 'vitest';

import { isAppRoute } from './isAppRoute';

describe('isAppRoute', () => {
  it.each(['/', '/work', '/speaking#invite', '/writing?page=2'])(
    'treats %s as an app route',
    (href) => {
      expect(isAppRoute(href)).toBe(true);
    },
  );

  it.each([
    'https://github.com/yuschick',
    '//example.com/work',
    'mailto:hello@example.com',
    '#main',
    '/rss.xml',
    '/media/kit.pdf',
  ])('treats %s as not an app route', (href) => {
    expect(isAppRoute(href)).toBe(false);
  });
});
