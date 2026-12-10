import type { MouseEventHandler } from 'react';

export interface CopyButtonProps {
  /**
   * What's copied, when the label repeats on the page with different text,
   * such as "Official headshot". It names the button with `linkName`
   * (media-kit D8). Left out, the visible label is the name.
   */
  context?: string;
  /**
   * The context while the button shows "Copied", when "Copied" alone would
   * lose what was copied, such as "Official headshot alt text" (media-kit
   * D8). Left out, `context` is used in both states.
   */
  copiedContext?: string;
  /** The visible action, such as "Copy alt text". */
  label: string;
  /** The text the button copies. */
  text: string;
}

export interface UseCopyButtonOptions {
  context?: string;
  copiedContext?: string;
  label: string;
  text: string;
}

export interface UseCopyButtonReturn {
  /** The props CopyButton spreads on its Button. */
  buttonProps: {
    'aria-label'?: string;
    onClick: MouseEventHandler<HTMLButtonElement>;
  };
  /** Whether the button shows "Copied" (media-kit D7). */
  isCopied: boolean;
}
