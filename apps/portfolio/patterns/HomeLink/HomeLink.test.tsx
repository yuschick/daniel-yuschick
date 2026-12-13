import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps, MouseEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeLink } from './HomeLink';

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));

vi.mock('next/navigation', () => ({ usePathname }));

// Next's Link needs its router to navigate, so this one only reports the click.
vi.mock('next/link', () => ({
  default: function NextLink({
    children,
    href,
    onNavigate,
    ...htmlAttributes
  }: ComponentProps<'a'> & { onNavigate?: () => void }) {
    const handleClick = (event: MouseEvent) => {
      event.preventDefault();
      onNavigate?.();
    };

    return (
      <a {...htmlAttributes} href={href} onClick={handleClick}>
        {children}
      </a>
    );
  },
}));

describe('HomeLink', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('scrollTo', scrollTo);
    vi.stubGlobal('innerHeight', 800);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  const getLink = () =>
    screen.getByRole('link', { name: 'Daniel Yuschick, home' });

  it('links to Home', () => {
    usePathname.mockReturnValue('/about');
    render(<HomeLink />);

    expect(getLink().getAttribute('href')).toBe('/');
  });

  it('scrolls to the top on Home, where Next would not (home-shell D19)', () => {
    usePathname.mockReturnValue('/');
    render(<HomeLink />);

    fireEvent.click(getLink());

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0 });
  });

  it('leaves the scroll to Next from another page', () => {
    usePathname.mockReturnValue('/about');
    render(<HomeLink />);

    fireEvent.click(getLink());

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('plays the Logo only after a return to the top, on the same link (home-shell D18)', () => {
    usePathname.mockReturnValue('/');
    const { container } = render(<HomeLink />);
    const link = getLink();
    const countAnimated = () =>
      container.querySelectorAll('[data-animated="true"]').length;

    expect(countAnimated()).toBe(0);

    for (const offset of [2000, 0]) {
      vi.stubGlobal('scrollY', offset);
      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });
    }

    // Both lockups, of which one shows.
    expect(countAnimated()).toBe(2);
    // The link itself stays, so it can't lose focus.
    expect(getLink()).toBe(link);
  });
});
