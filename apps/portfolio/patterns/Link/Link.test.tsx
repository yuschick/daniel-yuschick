import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { isAppRoute, Link } from './Link';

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

describe('Link', () => {
  it('renders an app route as a link to that route', () => {
    render(<Link href="/work">Work</Link>);

    expect(screen.getByRole('link', { name: 'Work' })).toHaveProperty(
      'pathname',
      '/work',
    );
  });

  it('renders anything else as a plain link with every attribute it is given', () => {
    render(
      <Link className="probe" href="mailto:hello@example.com">
        Email
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'Email' });
    expect(link.getAttribute('href')).toBe('mailto:hello@example.com');
    expect(link.className).toBe('probe');
  });
});
