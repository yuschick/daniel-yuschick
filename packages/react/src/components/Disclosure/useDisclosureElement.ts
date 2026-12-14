'use client';

import { useEventCallback } from '@package-hooks/useEventCallback';
import { useMergeRefs } from '@package-hooks/useMergeRefs';
import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { useEffect, useRef, useState } from 'react';

import styles from './Disclosure.module.css';
import type { DisclosureHTMLAttributes } from './Disclosure.types';
import type { UseDisclosureReturn } from './useDisclosure';

const SCOPE = 'Disclosure';

export interface UseDisclosureElementOptions {
  externalRef?: React.Ref<HTMLDetailsElement>;
  htmlAttributes: DisclosureHTMLAttributes;
  /** The active store: the consumer's, or Disclosure's local one (RX-09). */
  store: UseDisclosureReturn;
  summaryAriaLabel?: string;
  summaryText: string;
}

export interface UseDisclosureElementReturn {
  chevronProps: { className: string | undefined };
  panelProps: { className: string | undefined };
  rootProps: React.ComponentPropsWithRef<'details'>;
  summaryProps: {
    'aria-label': string | undefined;
    className: string | undefined;
  };
}

/**
 * Reports a summary with no visible label, or one whose accessible name
 * doesn't contain it, which someone using voice control couldn't say (2.5.3,
 * A11Y-04, D8). `logger.error` throws in development and does nothing in
 * production.
 */
function validateLabel({
  summaryAriaLabel,
  summaryText,
}: Pick<UseDisclosureElementOptions, 'summaryAriaLabel' | 'summaryText'>) {
  if (summaryText.trim() === '') {
    logger.error({
      message:
        '`summaryText` is empty, so the summary has no accessible name. Pass the visible label.',
      scope: SCOPE,
    });
  }
  if (
    summaryAriaLabel !== undefined &&
    !summaryAriaLabel.toLowerCase().includes(summaryText.toLowerCase())
  ) {
    logger.error({
      message: `\`summaryAriaLabel\` has to contain the visible label, "${summaryText}", but it's "${summaryAriaLabel}". Start it with the label, as in "TL;DR: Posti".`,
      scope: SCOPE,
    });
  }
}

/**
 * The elements' props, the label check, and what keeps the native `<details>`
 * and the state in step. The browser does the toggling: the state follows the
 * element's `toggle` event, and the element follows the state's `isOpen`
 * (D12). Internal: not exported from `index.ts`.
 *
 * @param options - The active store, the summary's label and name, and the root's attributes and ref.
 * @returns The props for each element Disclosure renders.
 */
export function useDisclosureElement({
  externalRef,
  htmlAttributes,
  store,
  summaryAriaLabel,
  summaryText,
}: UseDisclosureElementOptions): UseDisclosureElementReturn {
  validateLabel({ summaryAriaLabel, summaryText });

  const { isOpen, setIsOpen } = store;
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const mergedRef = useMergeRefs([externalRef, detailsRef]);
  // What the element last showed, as far as the state has heard, so a `toggle`
  // that comes after hydration has settled it isn't reported twice (D12).
  const lastIsOpenRef = useRef(isOpen);
  // Counts the changes reported, so the effect below runs after each one, even
  // when the state doesn't change (D12).
  const [changeCount, setChangeCount] = useState(0);

  // Reads refs, so it's a stable event callback, never called in render.
  const reportChange = useEventCallback((details: HTMLDetailsElement) => {
    // The element's `open` and not the event's `newState`, because the browser
    // merges quick toggles into one late event.
    const nextIsOpen = details.open;
    if (nextIsOpen === lastIsOpenRef.current) {
      return;
    }
    lastIsOpenRef.current = nextIsOpen;
    setChangeCount((count) => count + 1);
    setIsOpen(nextIsOpen);
  });

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) {
      return;
    }
    if (details.open !== isOpen && details.open !== lastIsOpenRef.current) {
      // Nobody reported this one: the reader opened or closed it before the
      // page hydrated, so the state takes it (RX-14).
      reportChange(details);
      return;
    }
    // A controlled parent that didn't accept a change leaves `isOpen` as it
    // was, so React has nothing to update, and it's put back here (RX-07).
    if (details.open !== isOpen) {
      details.open = isOpen;
    }
    lastIsOpenRef.current = isOpen;
  }, [changeCount, isOpen, reportChange]);

  const handleToggle = (event: React.ToggleEvent<HTMLDetailsElement>) => {
    // React also passes up a `toggle` from inside the panel, such as a nested
    // Disclosure's, which the browser doesn't.
    if (event.target === event.currentTarget) {
      reportChange(event.currentTarget);
    }
  };

  const internalProps = {
    ref: mergedRef,
    className: styles.disclosure,
    onToggle: handleToggle,
    open: isOpen,
  } satisfies React.ComponentPropsWithRef<'details'>;

  return {
    chevronProps: { className: styles.chevron },
    panelProps: { className: styles.panel },
    rootProps: mergeProps(internalProps, htmlAttributes),
    summaryProps: {
      'aria-label': summaryAriaLabel,
      className: styles.summary,
    },
  };
}
