import type { MouseEventHandler, RefObject } from 'react';

interface CopyButtonBaseProps {
  /** The visible action, such as "Copy alt text". */
  label: string;
  /** The text the button copies. */
  text: string;
  /** `ghost` where an outline would compete with its container's, such as a code block's header. */
  variant?: 'ghost' | 'outlined';
}

/** A label that repeats on the page, named with its context (media-kit D8). */
interface CopyButtonWithContextProps extends CopyButtonBaseProps {
  /**
   * What's copied, when the label repeats on the page with different text,
   * such as "Official headshot". It names the button with `linkName`.
   */
  context: string;
  /**
   * The context while the button shows "Copied", when "Copied" alone would
   * lose what was copied, such as "Official headshot alt text". Left out,
   * `context` is used in both states.
   */
  copiedContext?: string;
}

/**
 * A unique label, which is the whole name. A copied context needs a context
 * to replace, so it can't be given alone (TS-08).
 */
interface CopyButtonWithoutContextProps extends CopyButtonBaseProps {
  context?: never;
  copiedContext?: never;
}

export type CopyButtonProps =
  CopyButtonWithContextProps | CopyButtonWithoutContextProps;

export interface UseCopyButtonOptions {
  context?: string;
  copiedContext?: string;
  label: string;
  text: string;
}

/** Hides a label from assistive technology while the other shows (D8). */
interface CopyButtonLabelProps {
  'aria-hidden'?: 'true';
}

export interface UseCopyButtonReturn {
  /** The props of the action label, hidden while copied. */
  actionLabelProps: CopyButtonLabelProps;
  /** The props CopyButton spreads on its Button. */
  buttonProps: {
    'aria-label'?: string;
    onClick: MouseEventHandler<HTMLButtonElement>;
  };
  /** The props of the "Copied" label, hidden until a copy. */
  copiedLabelProps: CopyButtonLabelProps;
  /** Whether the button shows "Copied" (media-kit D7). */
  isCopied: boolean;
  /** The props of the label slot, whose state CSS reads (CSS-06). */
  labelsProps: {
    'data-copied'?: 'true';
  };
  /** The countdown sweep behind the button, which a copy animates (D7). */
  sweepRef: RefObject<HTMLSpanElement | null>;
}
