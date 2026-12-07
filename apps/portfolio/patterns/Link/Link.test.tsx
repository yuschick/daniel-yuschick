import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { isAppRoute, Link } from './Link';

// A stand-in for Next's Link that marks its output, so a test can tell which
// branch rendered (D10): Next's Link for an app route, a plain <a> otherwise.
vi.mock('next/link', () => ({
  default: function NextLink({
    children,
    ...htmlAttributes
  }: ComponentProps<'a'>) {
    return (
      <a data-next-link="" {...htmlAttributes}>
        {children}
      </a>
    );
  },
}));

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
  it("renders an app route through Next's Link", () => {
    render(<Link href="/work">Work</Link>);

    const link = screen.getByRole('link', { name: 'Work' });
    expect(link.hasAttribute('data-next-link')).toBe(true);
    expect(link.getAttribute('href')).toBe('/work');
  });

  it.each([
    'mailto:hello@example.com',
    'https://github.com/yuschick',
    '/rss.xml',
  ])('renders %s as a plain link, not through Next', (href) => {
    render(<Link href={href}>Elsewhere</Link>);

    const link = screen.getByRole('link', { name: 'Elsewhere' });
    expect(link.hasAttribute('data-next-link')).toBe(false);
    expect(link.getAttribute('href')).toBe(href);
  });

  it('passes every other attribute through on both branches', () => {
    render(
      <>
        <Link className="probe" href="/work">
          Work
        </Link>
        <Link className="probe" href="mailto:hello@example.com">
          Email
        </Link>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Work' }).className).toBe('probe');
    expect(screen.getByRole('link', { name: 'Email' }).className).toBe('probe');
  });
});
