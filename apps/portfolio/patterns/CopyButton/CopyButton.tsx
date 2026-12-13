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
 * Behind it, a sweep counts the five seconds down, when motion is welcome.
 */
export const CopyButton = function CopyButton({
  context,
  copiedContext,
  label,
  text,
  variant = 'outlined',
}: CopyButtonProps) {
  const {
    actionLabelProps,
    buttonProps,
    copiedLabelProps,
    isCopied,
    labelsProps,
    sweepRef,
  } = useCopyButton({ context, copiedContext, label, text });

  return (
    <span className={styles['copy-button']}>
      {/* The countdown sweep behind the button, decoration only (D7) */}
      <span aria-hidden="true" className={styles.sweep} ref={sweepRef} />
      <Button
        {...buttonProps}
        iconLeading={isCopied ? CheckIcon : CopyIcon}
        intent="strong"
        size="s"
        type="button"
        variant={variant}
      >
        <span {...labelsProps} className={styles.labels}>
          <span {...actionLabelProps} className={styles.action}>
            {label}
          </span>
          <span {...copiedLabelProps} className={styles.copied}>
            {COPY_LABELS.copied}
          </span>
        </span>
      </Button>
    </span>
  );
};
