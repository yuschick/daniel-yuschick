'use client';

import { useAnnouncer } from '@portfolio-patterns/Announcer';
import { linkName } from '@portfolio-patterns/Link';
import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  UseCopyButtonOptions,
  UseCopyButtonReturn,
} from './CopyButton.types';

/** How long the button shows "Copied", in milliseconds (media-kit D7). */
const COPIED_FOR = 5000;

/**
 * The countdown sweep: it starts full and empties toward the inline start
 * over the copied state's five seconds (media-kit D7). The page is
 * left-to-right only, so the inset's right side is the inline end.
 */
const SWEEP_KEYFRAMES: Keyframe[] = [
  { clipPath: 'inset(0 0 0 0)' },
  { clipPath: 'inset(0 100% 0 0)' },
];

/** CopyButton's interface strings (media-kit D10, home-shell D15). */
export const COPY_LABELS = {
  copied: 'Copied',
  failed: "Couldn't copy. Select the text to copy it instead.",
} as const;

/**
 * CopyButton's logic (RX-09): copies the text, shows "Copied" for five
 * seconds, restarting on each copy, and announces the result through the
 * site's polite region (media-kit D7 to D10). The name follows the visible
 * label, with the context when the label repeats (D8).
 *
 * @returns The Button's and its labels' props, and whether it shows "Copied".
 */
export function useCopyButton({
  context,
  copiedContext,
  label,
  text,
}: UseCopyButtonOptions): UseCopyButtonReturn {
  const { announce } = useAnnouncer();
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sweepRef = useRef<HTMLSpanElement>(null);
  const sweepAnimationRef = useRef<Animation>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      sweepAnimationRef.current?.cancel();
    },
    [],
  );

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A denied permission, an insecure context or no clipboard at all
      announce({ message: COPY_LABELS.failed });
      return;
    }

    clearTimeout(timerRef.current);
    setIsCopied(true);
    timerRef.current = setTimeout(() => {
      setIsCopied(false);
    }, COPIED_FOR);
    // The timer's own duration drives the sweep, so the two can't drift.
    // CSS shows the sweep only when motion is welcome (CSS-03).
    sweepAnimationRef.current?.cancel();
    sweepAnimationRef.current = sweepRef.current?.animate(SWEEP_KEYFRAMES, {
      duration: COPIED_FOR,
      easing: 'linear',
      fill: 'forwards',
    });
    announce({ clearAfterMs: COPIED_FOR, message: COPY_LABELS.copied });
  }, [announce, text]);

  const handleClick = useCallback(() => {
    void copy();
  }, [copy]);

  const shownLabel = isCopied ? COPY_LABELS.copied : label;

  return {
    actionLabelProps: { 'aria-hidden': isCopied ? 'true' : undefined },
    buttonProps: {
      'aria-label':
        context === undefined
          ? undefined
          : linkName({
              context: isCopied ? (copiedContext ?? context) : context,
              label: shownLabel,
            }),
      onClick: handleClick,
    },
    copiedLabelProps: { 'aria-hidden': isCopied ? undefined : 'true' },
    isCopied,
    labelsProps: { 'data-copied': isCopied ? 'true' : undefined },
    sweepRef,
  };
}
