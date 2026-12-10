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

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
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
  };
}
