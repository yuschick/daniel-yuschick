'use client';

import { useMergeRefs } from '@package-hooks/useMergeRefs';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { useEffect, useRef, useState } from 'react';

import styles from './ScrollRegion.module.css';
import type {
  UseScrollRegionOptions,
  UseScrollRegionReturn,
} from './ScrollRegion.types';

/**
 * Makes the root a named region and a tab stop while its content is wider than
 * it is, so a keyboard can scroll it, and a plain `<div>` when everything fits.
 * CSS does the scrolling; this only decides the semantics, which CSS can't
 * change (A11Y-02). Internal: not exported from `index.ts` (RX-09, D9).
 *
 * @param options - The region's name, the consumer's ref and the remaining attributes.
 * @returns The props for the root and for the content `<div>` inside it.
 */
export function useScrollRegion({
  ariaLabel,
  externalRef,
  htmlAttributes,
}: UseScrollRegionOptions): UseScrollRegionReturn {
  const regionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const mergedRegionRef = useMergeRefs([externalRef, regionRef]);
  // Plain until it's measured, so the server and the first client render match (RX-14, D10).
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    const region = regionRef.current;
    const content = contentRef.current;
    if (!region || !content) {
      return;
    }

    // The browser also calls this once as soon as it starts observing.
    const observer = new ResizeObserver(() => {
      setIsScrollable(region.scrollWidth > region.clientWidth);
    });
    observer.observe(region);
    observer.observe(content);

    return () => {
      observer.disconnect();
    };
  }, []);

  const internalProps = {
    // A name isn't allowed on an element with no role, so all three go together.
    'aria-label': isScrollable ? ariaLabel : undefined,
    className: styles['scroll-region'],
    ref: mergedRegionRef,
    role: isScrollable ? 'region' : undefined,
    tabIndex: isScrollable ? 0 : undefined,
  } satisfies React.ComponentPropsWithRef<'div'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // ScrollRegion.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    contentProps: { className: styles.content, ref: contentRef },
    regionProps: mergedProps,
  };
}
