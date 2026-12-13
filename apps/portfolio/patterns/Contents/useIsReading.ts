'use client';

import { useEffect, useRef, useState } from 'react';

import type { UseIsReadingReturn } from './Contents.types';

/**
 * Tells whether the article is what's right under the header, which is when
 * its bar shows (article D10). It observes the bar's parent against a line
 * one pixel tall where the bar sticks, so a jump from one end of the page to
 * the other can't be missed.
 *
 * @returns The bar's ref, and whether it shows.
 */
export function useIsReading(): UseIsReadingReturn {
  const barRef = useRef<HTMLDivElement>(null);
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    const bar = barRef.current;
    const article = bar?.parentElement;

    if (!bar || !article) {
      return undefined;
    }

    let observer: IntersectionObserver | undefined;

    const observe = () => {
      const line = Math.round(
        Number.parseFloat(getComputedStyle(bar).insetBlockStart) || 0,
      );

      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsReading(entry?.isIntersecting ?? false);
        },
        {
          rootMargin: `-${String(line)}px 0px -${String(Math.max(window.innerHeight - line - 1, 0))}px 0px`,
        },
      );
      observer.observe(article);
    };

    observe();
    window.addEventListener('resize', observe);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, []);

  return { barRef, isReading };
}
