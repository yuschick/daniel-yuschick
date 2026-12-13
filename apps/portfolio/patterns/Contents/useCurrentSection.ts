'use client';

import { useEffect, useState } from 'react';

import type {
  UseCurrentSectionOptions,
  UseCurrentSectionReturn,
} from './Contents.types';

/** The part of the viewport above the line a heading must cross. */
const READING_LINE = 0.34;

/**
 * Where a heading lands when it's linked to, with a pixel to spare: the space
 * CSS keeps clear for the header and the bar, and the heading's own.
 */
function landingLine(heading: HTMLElement): number {
  const padding = getComputedStyle(
    document.documentElement,
  ).scrollPaddingBlockStart;
  const margin = getComputedStyle(heading).scrollMarginBlockStart;

  return (
    (Number.parseFloat(padding) || 0) + (Number.parseFloat(margin) || 0) + 1
  );
}

/**
 * Follows the section being read: the last heading above the upper third of
 * the viewport, or above where a linked heading lands when that's lower, as
 * on a short or zoomed screen (article D14). The observed area reaches far
 * above the viewport, so a jump past several headings reports all of them.
 *
 * @param options - The sections, whose ids are their headings'.
 * @returns The current section.
 */
export function useCurrentSection({
  items,
}: UseCurrentSectionOptions): UseCurrentSectionReturn {
  const [currentId, setCurrentId] = useState<string>();

  useEffect(() => {
    const headings = items.flatMap(
      ({ id }) => document.getElementById(id) ?? [],
    );
    const [firstHeading] = headings;

    if (!firstHeading) {
      return undefined;
    }

    let observer: IntersectionObserver | undefined;

    const observe = () => {
      const passedIds = new Set<string>();
      const line = Math.max(
        window.innerHeight * READING_LINE,
        landingLine(firstHeading),
      );

      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries) {
            if (isIntersecting) {
              passedIds.add(target.id);
            } else {
              passedIds.delete(target.id);
            }
          }

          setCurrentId(
            headings.filter(({ id }) => passedIds.has(id)).at(-1)?.id,
          );
        },
        {
          rootMargin: `1000000px 0px -${String(Math.max(Math.round(window.innerHeight - line), 0))}px 0px`,
        },
      );

      for (const heading of headings) {
        observer.observe(heading);
      }
    };

    observe();
    window.addEventListener('resize', observe);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [items]);

  return { currentItem: items.find(({ id }) => id === currentId) };
}
