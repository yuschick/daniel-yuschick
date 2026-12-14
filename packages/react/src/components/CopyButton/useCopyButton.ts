'use client';

import { mergeProps } from '@package-internal/utils/mergeProps';
import { useEffect, useRef, useState } from 'react';

import { CheckIcon, CopyIcon } from '@dy/icons/react';

import { useAnnouncer } from '../Announcer';
import styles from './CopyButton.module.css';
import type {
  UseCopyButtonOptions,
  UseCopyButtonReturn,
} from './CopyButton.types';

/**
 * How long the button shows "Copied", in milliseconds. The timer and the sweep
 * both take it from here, so they can't drift apart.
 */
const COPIED_MS = 5000;

/**
 * The sweep starts full and empties toward the inline start. `inset()` has no
 * logical sides, so the CSS mirrors the sweep in a right-to-left page (D2).
 */
const SWEEP_KEYFRAMES: Keyframe[] = [
  { clipPath: 'inset(0 0 0 0)' },
  { clipPath: 'inset(0 100% 0 0)' },
];

/**
 * Copies the text, shows "Copied" for five seconds from the last successful
 * copy, and announces the result either way (D5). Internal: not exported from
 * `index.ts` (RX-09, D9).
 *
 * @param options - The text, the two names, the variant and the consumer's remaining attributes.
 * @returns The props for the Button and for each `<span>` in its label, and whether it shows "Copied".
 */
export function useCopyButton({
  ariaLabel,
  buttonAndHTMLAttributes,
  copiedAriaLabel,
  text,
  variant,
}: UseCopyButtonOptions): UseCopyButtonReturn {
  const { announce } = useAnnouncer();
  const sweepRef = useRef<HTMLSpanElement>(null);
  // A count, not a boolean, so another copy runs the effect again (D9).
  const [copyCount, setCopyCount] = useState(0);
  const isCopied = copyCount > 0;

  useEffect(() => {
    if (copyCount === 0) {
      return;
    }

    const timer = setTimeout(() => {
      setCopyCount(0);
    }, COPIED_MS);
    // CSS can't restart an animation on another copy, or share its duration
    // with the timer (A11Y-02). It still decides whether the sweep is seen.
    const sweepAnimation = sweepRef.current?.animate(SWEEP_KEYFRAMES, {
      duration: COPIED_MS,
      easing: 'linear',
      fill: 'forwards',
    });

    return () => {
      clearTimeout(timer);
      sweepAnimation?.cancel();
    };
  }, [copyCount]);

  const copyText = async () => {
    try {
      // Reading a missing clipboard throws in here too, so both failures end
      // in the same `catch` (D5).
      await navigator.clipboard.writeText(text);
    } catch {
      announce({ message: "Couldn't copy to the clipboard." });
      return;
    }
    setCopyCount((previousCount) => previousCount + 1);
    announce({ message: 'Copied' });
  };

  const handleClick = () => {
    void copyText();
  };

  const internalProps = {
    // While copied, the visible "Copied" is the name unless it has its own (D4).
    'aria-label': isCopied ? copiedAriaLabel : ariaLabel,
    iconLeading: isCopied ? CheckIcon : CopyIcon,
    intent: 'strong',
    onClick: handleClick,
    size: 's',
    type: 'button',
    variant,
  } satisfies UseCopyButtonReturn['buttonProps'];

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // CopyButton.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, buttonAndHTMLAttributes);

  return {
    actionLabelProps: {
      'aria-hidden': isCopied ? 'true' : undefined,
      className: styles.action,
    },
    buttonProps: mergedProps,
    copiedLabelProps: {
      'aria-hidden': isCopied ? undefined : 'true',
      className: styles.copied,
    },
    isCopied,
    labelsProps: {
      className: styles.labels,
      'data-copied': isCopied ? 'true' : undefined,
    },
    sweepProps: {
      'aria-hidden': 'true',
      className: styles.sweep,
      ref: sweepRef,
    },
  };
}
