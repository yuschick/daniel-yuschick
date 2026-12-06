import { renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { NavigationContext } from './Navigation';
import type { UseNavigationItemOptions } from './Navigation.types';
import { useNavigationItem } from './useNavigationItem';

interface RenderOptions {
  currentPath: string;
  href: string;
  htmlAttributes?: UseNavigationItemOptions['htmlAttributes'];
}

/** Runs the hook inside a Navigation's Context, as Navigation.Item does. */
function renderItem({ currentPath, href, htmlAttributes = {} }: RenderOptions) {
  return renderHook(() => useNavigationItem({ href, htmlAttributes }), {
    wrapper: ({ children }: { children: React.ReactNode }) =>
      createElement(NavigationContext, { value: { currentPath } }, children),
  }).result.current;
}

const readCurrent = (options: RenderOptions) =>
  renderItem(options).anchorProps['aria-current'];

describe('useNavigationItem', () => {
  describe('deriving aria-current (D13)', () => {
    it('marks an exact match as the page', () => {
      expect(readCurrent({ currentPath: '/work', href: '/work' })).toBe('page');
      expect(readCurrent({ currentPath: '/', href: '/' })).toBe('page');
    });

    it('marks an ancestor section as true, on a / boundary only', () => {
      expect(
        readCurrent({ currentPath: '/work/case-study', href: '/work' }),
      ).toBe('true');
      expect(
        readCurrent({ currentPath: '/workshop', href: '/work' }),
      ).toBeUndefined();
    });

    it('never makes / an ancestor', () => {
      expect(readCurrent({ currentPath: '/', href: '/' })).toBe('page');
      expect(readCurrent({ currentPath: '/work', href: '/' })).toBeUndefined();
    });

    it('drops the query, hash and one trailing slash on both sides', () => {
      expect(readCurrent({ currentPath: '/work/', href: '/work' })).toBe(
        'page',
      );
      expect(readCurrent({ currentPath: '/work', href: '/work/' })).toBe(
        'page',
      );
      expect(
        readCurrent({ currentPath: '/work?page=2#top', href: '/work' }),
      ).toBe('page');
      expect(readCurrent({ currentPath: '/', href: '/#contact' })).toBe('page');
      expect(readCurrent({ currentPath: '/work', href: '/work?tab=1' })).toBe(
        'page',
      );
    });

    it('keeps any further trailing slash and compares as written', () => {
      // `/work//` normalizes to `/work/`, which marks only paths under `/work//`.
      expect(
        readCurrent({ currentPath: '/work', href: '/work//' }),
      ).toBeUndefined();
      expect(readCurrent({ currentPath: '/work//x', href: '/work//' })).toBe(
        'true',
      );
      expect(readCurrent({ currentPath: '/work//case', href: '/work' })).toBe(
        'true',
      );
    });

    it('compares case-sensitively, with no decoding', () => {
      expect(readCurrent({ currentPath: '/Work', href: '/Work' })).toBe('page');
      expect(
        readCurrent({ currentPath: '/Work', href: '/work' }),
      ).toBeUndefined();
      expect(
        readCurrent({ currentPath: '/caf%C3%A9', href: '/café' }),
      ).toBeUndefined();
    });

    it('never marks an href that is not root-relative', () => {
      expect(readCurrent({ currentPath: '/work', href: '/work' })).toBe('page');
      for (const href of [
        'https://example.com/work',
        '//example.com/work',
        'work',
        '#work',
        '?work',
      ]) {
        expect(readCurrent({ currentPath: '/work', href })).toBeUndefined();
      }
    });

    it('marks nothing for an empty or non-root-relative currentPath', () => {
      expect(readCurrent({ currentPath: '/', href: '/' })).toBe('page');
      expect(readCurrent({ currentPath: '', href: '/' })).toBeUndefined();
      expect(
        readCurrent({ currentPath: 'https://example.com/work', href: '/work' }),
      ).toBeUndefined();
    });

    it('marks every matching item, with no longest match (D24)', () => {
      expect(
        readCurrent({ currentPath: '/work/studies/x', href: '/work' }),
      ).toBe('true');
      expect(
        readCurrent({ currentPath: '/work/studies/x', href: '/work/studies' }),
      ).toBe('true');
    });
  });

  it("merges the consumer's attributes, and keeps the derived aria-current over an untyped one", () => {
    const untyped: Record<string, string> = {
      'aria-current': 'false',
      'data-testid': 'item',
      title: 'Work',
    };
    const { anchorProps } = renderItem({
      currentPath: '/work',
      href: '/work',
      htmlAttributes: untyped,
    });

    expect(anchorProps['aria-current']).toBe('page');
    expect(anchorProps.href).toBe('/work');
    expect(anchorProps.title).toBe('Work');
    expect(anchorProps).toHaveProperty('data-testid', 'item');
    expect(anchorProps.className).toContain('item');
  });

  it('gives the label its class', () => {
    const { labelProps } = renderItem({ currentPath: '/', href: '/work' });

    expect(labelProps.className).toContain('label');
  });

  it('throws an error naming Navigation outside one (D22)', () => {
    expect(() =>
      renderHook(() =>
        useNavigationItem({ href: '/work', htmlAttributes: {} }),
      ),
    ).toThrow('Navigation');
  });
});
