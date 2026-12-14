'use client';

import { Button } from '../Button';
import type { CopyButtonProps } from './CopyButton.types';
import { useCopyButton } from './useCopyButton';

export const CopyButton = function CopyButton({
  ref: externalRef,
  // Intentionally `undefined` by default: the visible label is the name (RX-03, D4).
  'aria-label': ariaLabel,
  children,
  // Intentionally `undefined` by default: the name while copied is "Copied" (RX-03, D4).
  copiedAriaLabel,
  text,
  variant = 'outlined',
  ...buttonAndHTMLAttributes
}: CopyButtonProps) {
  const {
    actionLabelProps,
    buttonProps,
    copiedLabelProps,
    isCopied,
    labelsProps,
    sweepProps,
  } = useCopyButton({
    ariaLabel,
    buttonAndHTMLAttributes,
    copiedAriaLabel,
    text,
    variant,
  });

  return (
    <Button ref={externalRef} {...buttonProps}>
      {/* Always both labels, so the button is as wide as the wider one (D3). */}
      <span {...labelsProps}>
        <span {...actionLabelProps}>{children}</span>
        <span {...copiedLabelProps}>Copied</span>
      </span>
      {isCopied ? <span {...sweepProps} /> : null}
    </Button>
  );
};
