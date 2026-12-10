'use client';

import { CheckIcon, CopyIcon } from '@dy/icons/react';
import { Button } from '@dy/react';

import styles from './CopyButton.module.css';
import type { CopyButtonProps } from './CopyButton.types';
import { COPY_LABELS, useCopyButton } from './useCopyButton';

/**
 * A Button that copies a string (media-kit D6 to D10). For five seconds after
 * a copy it shows a check and "Copied". Both labels share one grid cell, so
 * the button never changes size, and the one not shown is hidden from
 * assistive technology, so the name follows the visible label (D7, D8).
 */
export const CopyButton = function CopyButton({
  context,
  copiedContext,
  label,
  text,
}: CopyButtonProps) {
  const { buttonProps, isCopied } = useCopyButton({
    context,
    copiedContext,
    label,
    text,
  });

  return (
    <Button
      {...buttonProps}
      iconLeading={isCopied ? CheckIcon : CopyIcon}
      intent="strong"
      size="s"
      type="button"
      variant="outlined"
    >
      <span
        className={styles.labels}
        data-copied={isCopied ? 'true' : undefined}
      >
        <span
          aria-hidden={isCopied ? 'true' : undefined}
          className={styles.action}
        >
          {label}
        </span>
        <span
          aria-hidden={isCopied ? undefined : 'true'}
          className={styles.copied}
        >
          {COPY_LABELS.copied}
        </span>
      </span>
    </Button>
  );
};
