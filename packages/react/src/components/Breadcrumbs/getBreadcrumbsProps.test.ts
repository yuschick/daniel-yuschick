import { createElement, Fragment } from 'react';
import { jsx } from 'react/jsx-runtime';
import { describe, expect, it } from 'vitest';

import type { GetBreadcrumbsPropsOptions } from './Breadcrumbs.types';
import { BreadcrumbsItem } from './BreadcrumbsItem';
import { getBreadcrumbsProps } from './getBreadcrumbsProps';

// getBreadcrumbsProps checks children without rendering them. `jsx` is the call
// `<Breadcrumbs.Item>` compiles to, which takes children as a prop, so the
// item's required `children` type-checks in a `.ts` file.
const work = jsx(BreadcrumbsItem, { children: 'Work', href: '/work' });
const studies = jsx(BreadcrumbsItem, {
  children: 'Case studies',
  href: '/work/studies',
});
const posti = jsx(BreadcrumbsItem, { children: 'Posti' });

const readBreadcrumbsProps = (
  options: Partial<GetBreadcrumbsPropsOptions> = {},
) =>
  getBreadcrumbsProps({
    ariaLabel: 'Breadcrumb',
    children: [work, posti],
    htmlAttributes: {},
    ...options,
  });

/** The two problems, each reported through the logger with Breadcrumbs' scope (D8). */
const INVALID_CHILD =
  '[@dy-react/breadcrumbs] Breadcrumbs accepts only Breadcrumbs.Item elements as direct children.';
const MISPLACED_CURRENT_PAGE =
  '[@dy-react/breadcrumbs] Only the last Breadcrumbs.Item can be the current page, so every item before it needs an href.';

describe('getBreadcrumbsProps', () => {
  describe('the <nav>', () => {
    it('is named by the aria-label it is given', () => {
      expect(readBreadcrumbsProps().navProps['aria-label']).toBe('Breadcrumb');
      expect(
        readBreadcrumbsProps({ ariaLabel: 'Murupolku' }).navProps['aria-label'],
      ).toBe('Murupolku');
    });

    it("gets the consumer's attributes and no class", () => {
      const { navProps } = readBreadcrumbsProps({
        htmlAttributes: { id: 'trail', title: 'Trail' },
      });

      expect(navProps.id).toBe('trail');
      expect(navProps.title).toBe('Trail');
      expect(navProps.className).toBeUndefined();
    });
  });

  it('makes the <ol> a list with its class, whatever the reset does to markers', () => {
    const { listProps } = readBreadcrumbsProps();

    expect(listProps.role).toBe('list');
    expect(listProps.className).toContain('list');
  });

  describe('checking children', () => {
    it.each([
      ['links and the current page', [work, studies, posti]],
      ['a trail that ends with a link', [work, studies]],
      ['one item', work],
    ])('accepts %s', (_name, children) => {
      expect(() => readBreadcrumbsProps({ children })).not.toThrow();
    });

    it.each([
      ['null', null],
      ['undefined', undefined],
      ['false', false],
      ['true', true],
    ])('skips %s, even after the current page', (_name, skipped) => {
      expect(() =>
        readBreadcrumbsProps({ children: [skipped, work, posti, skipped] }),
      ).not.toThrow();
    });

    it.each([
      ['text', ['Home', work]],
      ['a number', [work, 3]],
      ['a Fragment', [createElement(Fragment, null, work, posti)]],
      ['an <li>', [work, createElement('li', null, 'Posti')]],
      ['a wrapped item', [createElement('div', null, work), posti]],
    ])('reports %s', (_name, children) => {
      expect(() => readBreadcrumbsProps({ children })).toThrow(INVALID_CHILD);
    });

    it.each([
      ['a link after the current page', [posti, work]],
      ['two current pages', [work, posti, posti]],
      [
        'a current page in the middle, with a skipped child after it',
        [work, posti, null, studies],
      ],
    ])('reports %s', (_name, children) => {
      expect(() => readBreadcrumbsProps({ children })).toThrow(
        MISPLACED_CURRENT_PAGE,
      );
    });

    it('takes an empty href as a link, not the current page', () => {
      const emptyLink = jsx(BreadcrumbsItem, { children: 'Work', href: '' });

      expect(() =>
        readBreadcrumbsProps({ children: [emptyLink, posti] }),
      ).not.toThrow();
    });
  });
});
