'use client';

import { useEffect, useState } from 'react';

import type {
  UseScrollRegionOptions,
  UseScrollRegionReturn,
} from './ScrollRegion.types';

/**
 * Makes an element a named focus stop while its content is wider than it is,
 * so a keyboard can scroll it, and only then (article D17). It watches the
 * element and its content, since either can change size.
 *
 * @param options - The region's name.
 * @returns The props to spread on the scrolling element.
 */
export function useScrollRegion({
  label,
}: UseScrollRegionOptions): UseScrollRegionReturn {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    if (!element) {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      setIsScrollable(element.scrollWidth > element.clientWidth);
    });

    observer.observe(element);

    if (element.firstElementChild) {
      observer.observe(element.firstElementChild);
    }

    return () => {
      observer.disconnect();
    };
  }, [element]);

  return {
    regionProps: {
      ref: setElement,
      ...(isScrollable && {
        'aria-label': label,
        role: 'region',
        tabIndex: 0,
      }),
    },
  };
}
