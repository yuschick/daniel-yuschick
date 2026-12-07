import { createElement, Fragment } from 'react';
import { jsx } from 'react/jsx-runtime';
import { describe, expect, it } from 'vitest';

import { getNavigationProps } from './getNavigationProps';
import type { GetNavigationPropsOptions } from './Navigation.types';
import { NavigationItem } from './NavigationItem';

// getNavigationProps validates children without rendering them. `jsx` is the
// call `<Navigation.Item>` compiles to, which takes children as a prop, so the
// item's required `href` and `children` type-check in a `.ts` file.
const work = jsx(NavigationItem, { children: 'Work', href: '/work' });
const about = jsx(NavigationItem, { children: 'About', href: '/about' });

function readNavigationProps(options: Partial<GetNavigationPropsOptions> = {}) {
  return getNavigationProps({
    children: [work, about],
    htmlAttributes: { 'aria-label': 'Primary' },
    ...options,
  });
}

/** Every invalid child throws through the logger, with Navigation's scope (D1). */
const NAVIGATION_ERROR = /^\[@dy-react\/navigation\] /;

describe('getNavigationProps', () => {
  describe('validating children', () => {
    it('accepts Navigation.Item elements', () => {
      expect(readNavigationProps().items).toHaveLength(2);
    });

    it('skips null, undefined and booleans, so items can be conditional', () => {
      expect(
        readNavigationProps({
          children: [false, null, work, undefined, about, true],
        }).items,
      ).toHaveLength(2);
    });

    it.each([
      ['text', ['Home', work]],
      ['a number', [work, 3]],
      ['a Fragment', [createElement(Fragment, null, work, about)]],
      ['an <a>', [work, createElement('a', { href: '/talk' }, 'Talk')]],
      ['a wrapped item', [createElement('div', null, work), about]],
    ])('rejects %s', (_name, children) => {
      expect(() => readNavigationProps({ children })).toThrow(NAVIGATION_ERROR);
    });
  });

  it('returns each item with a key, without null, undefined or booleans', () => {
    const { items } = readNavigationProps({
      children: [null, work, false, about, undefined],
    });

    expect(items).toEqual([
      { child: work, key: '.1' },
      { child: about, key: '.3' },
    ]);
  });

  it("keys an item by its own key when it has one, and by its position when it doesn't", () => {
    const keyed = jsx(NavigationItem, { children: 'Work', href: '/work' }, '1');
    const { items } = readNavigationProps({ children: [about, keyed] });

    // The prefixes keep an own key of '1' apart from a position of 1.
    expect(items.map(({ key }) => key)).toEqual(['.0', '$1']);
  });

  it("gives the <nav> its class and the consumer's attributes", () => {
    const { navProps } = readNavigationProps({
      htmlAttributes: {
        'aria-label': 'Primary',
        id: 'site-nav',
        title: 'Site',
      },
    });

    expect(navProps.className).toContain('navigation');
    expect(navProps['aria-label']).toBe('Primary');
    expect(navProps.id).toBe('site-nav');
    expect(navProps.title).toBe('Site');
  });

  it('passes aria-labelledby through as the name', () => {
    const { navProps } = readNavigationProps({
      htmlAttributes: { 'aria-labelledby': 'nav-heading' },
    });

    expect(navProps['aria-labelledby']).toBe('nav-heading');
    expect(navProps['aria-label']).toBeUndefined();
    expect(navProps.className).toContain('navigation');
  });

  it('makes the <ul> a list with its class, whatever the reset does to markers', () => {
    const { listProps } = readNavigationProps();

    expect(listProps.role).toBe('list');
    expect(listProps.className).toContain('list');
  });
});
