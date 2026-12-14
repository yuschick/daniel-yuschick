import { logger } from '@package-internal/utils/logger';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnchorAsProps } from '../Anchor';
import { getPaginationProps } from './getPaginationProps';
import type { GetPaginationPropsOptions } from './Pagination.types';

function readPaginationProps(options: Partial<GetPaginationPropsOptions> = {}) {
  return getPaginationProps({
    ariaLabel: 'Articles pages',
    currentPage: 2,
    getHref: ({ page }) => `/articles/page/${String(page)}`,
    htmlAttributes: {},
    linkAs: 'a',
    pageCount: 3,
    ...options,
  });
}

const warn = vi.spyOn(console, 'warn');

describe('getPaginationProps', () => {
  beforeEach(() => {
    warn.mockImplementation(() => undefined);
  });

  afterEach(() => {
    warn.mockReset();
    // Each message is logged once, so every test starts with none logged.
    logger.clear('Pagination');
  });

  it('gives each page a link with its address, number and name, in order', () => {
    const { pageLinksProps } = readPaginationProps();

    expect(
      pageLinksProps.map(({ 'aria-label': ariaLabel, children, href }) => ({
        ariaLabel,
        children,
        href,
      })),
    ).toEqual([
      { ariaLabel: 'Page 1', children: '1', href: '/articles/page/1' },
      { ariaLabel: 'Page 2', children: '2', href: '/articles/page/2' },
      { ariaLabel: 'Page 3', children: '3', href: '/articles/page/3' },
    ]);
  });

  it('marks only the current page, and fills it', () => {
    const { pageLinksProps } = readPaginationProps();

    expect(
      pageLinksProps.map(
        ({ 'aria-current': ariaCurrent, intent, size, variant }) => ({
          ariaCurrent,
          intent,
          size,
          variant,
        }),
      ),
    ).toEqual([
      { ariaCurrent: undefined, intent: 'subtle', size: 's', variant: 'ghost' },
      { ariaCurrent: 'page', intent: 'strong', size: 's', variant: 'filled' },
      { ariaCurrent: undefined, intent: 'subtle', size: 's', variant: 'ghost' },
    ]);
  });

  it('links to the page before and the page after', () => {
    const { nextLinkProps, previousLinkProps } = readPaginationProps();

    expect(previousLinkProps).toEqual({
      as: 'a',
      href: '/articles/page/1',
      intent: 'subtle',
      rel: 'prev',
      size: 's',
      variant: 'outlined',
    });
    expect(nextLinkProps).toEqual({
      as: 'a',
      href: '/articles/page/3',
      intent: 'subtle',
      rel: 'next',
      size: 's',
      variant: 'outlined',
    });
  });

  it('has no previous link on the first page', () => {
    const { nextLinkProps, previousLinkProps } = readPaginationProps({
      currentPage: 1,
    });

    expect(previousLinkProps).toBeUndefined();
    expect(nextLinkProps?.href).toBe('/articles/page/2');
  });

  it('has no next link on the last page', () => {
    const { nextLinkProps, previousLinkProps } = readPaginationProps({
      currentPage: 3,
    });

    expect(nextLinkProps).toBeUndefined();
    expect(previousLinkProps?.href).toBe('/articles/page/2');
  });

  it('renders every link as linkAs', () => {
    const linkAs = ({ children, ...htmlAttributes }: AnchorAsProps) =>
      createElement('a', htmlAttributes, children);
    const { nextLinkProps, pageLinksProps, previousLinkProps } =
      readPaginationProps({ linkAs });

    expect(
      [previousLinkProps, ...pageLinksProps, nextLinkProps].map(
        (linkProps) => linkProps?.as,
      ),
    ).toEqual([linkAs, linkAs, linkAs, linkAs, linkAs]);
  });

  it('says which page is shown in the status', () => {
    expect(readPaginationProps().statusText).toBe('Page 2 of 3');
  });

  it("names the <nav>, and merges the consumer's attributes", () => {
    const onClick = vi.fn();
    const { navProps } = readPaginationProps({
      htmlAttributes: { id: 'pages', onClick },
    });

    expect(navProps['aria-label']).toBe('Articles pages');
    expect(navProps.className).toContain('pagination');
    expect(navProps.id).toBe('pages');
    expect(navProps.onClick).toBe(onClick);
  });

  describe('numbers it can’t use (D10)', () => {
    it.each([
      ['too low', { currentPage: 0 }, 1, 3],
      ['below zero', { currentPage: -4 }, 1, 3],
      ['too high', { currentPage: 9 }, 3, 3],
      ['fractional', { currentPage: 2.7 }, 2, 3],
      ['NaN', { currentPage: Number.NaN }, 1, 3],
      ['infinite', { currentPage: Number.POSITIVE_INFINITY }, 3, 3],
    ])(
      'moves a currentPage that’s %s to a page that exists, and warns',
      (_name, options, currentPage, pageCount) => {
        const { pageLinksProps, resolvedCurrentPage, resolvedPageCount } =
          readPaginationProps(options);

        expect(resolvedCurrentPage).toBe(currentPage);
        expect(resolvedPageCount).toBe(pageCount);
        expect(
          pageLinksProps.find((linkProps) => linkProps['aria-current'])
            ?.children,
        ).toBe(String(currentPage));
        expect(warn).toHaveBeenCalledOnce();
        expect(warn).toHaveBeenCalledWith(
          expect.stringMatching(/^\[@dy-react\/pagination\] /),
        );
      },
    );

    it('rounds a fractional pageCount down, and warns', () => {
      const { nextLinkProps, pageLinksProps, resolvedPageCount } =
        readPaginationProps({ currentPage: 3, pageCount: 3.9 });

      expect(resolvedPageCount).toBe(3);
      expect(pageLinksProps).toHaveLength(3);
      expect(nextLinkProps).toBeUndefined();
      expect(warn).toHaveBeenCalledOnce();
    });

    it.each([Number.NaN, Number.POSITIVE_INFINITY])(
      'counts a pageCount of %d as no pages, and warns',
      (pageCount) => {
        const { pageLinksProps, resolvedPageCount } = readPaginationProps({
          currentPage: 1,
          pageCount,
        });

        expect(resolvedPageCount).toBe(0);
        expect(pageLinksProps).toEqual([]);
        expect(warn).toHaveBeenCalledOnce();
      },
    );

    it.each([
      ['every page of a list', { currentPage: 3, pageCount: 3 }],
      ['page 1 of 1', { currentPage: 1, pageCount: 1 }],
      ['page 1 of an empty list', { currentPage: 1, pageCount: 0 }],
    ])('doesn’t warn about %s', (_name, options) => {
      expect(readPaginationProps(options).resolvedCurrentPage).toBe(
        options.currentPage,
      );
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
