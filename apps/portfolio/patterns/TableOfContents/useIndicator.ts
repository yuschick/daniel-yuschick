'use client';

import { useEffect, useRef } from 'react';

import type {
  UseIndicatorOptions,
  UseIndicatorReturn,
} from './TableOfContents.types';

/**
 * Keeps the list's one indicator beside its current item (article D14). It
 * writes the item's offset and size as custom properties, and measures again
 * when the list changes size, such as when its disclosure opens.
 *
 * @param options - The current item's id.
 * @returns The list's ref.
 */
export function useIndicator({
  currentId,
}: UseIndicatorOptions): UseIndicatorReturn {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;

    if (!list) {
      return undefined;
    }

    const place = () => {
      const current = list.querySelector<HTMLElement>('[aria-current]');

      list.style.setProperty(
        '--table-of-contents-offset-indicator',
        `${String(current?.offsetTop ?? 0)}px`,
      );
      list.style.setProperty(
        '--table-of-contents-size-indicator',
        `${String(current?.offsetHeight ?? 0)}px`,
      );
    };

    place();

    const observer = new ResizeObserver(place);

    observer.observe(list);

    return () => {
      observer.disconnect();
    };
  }, [currentId]);

  return { listRef };
}
