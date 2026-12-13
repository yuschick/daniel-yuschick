'use client';

import { ArrowLeftIcon } from '@dy/icons/react';
import { Button } from '@dy/react';

import styles from './BackButton.module.css';
import type { BackButtonProps } from './BackButton.types';
import { useBackButton } from './useBackButton';

/**
 * A Button that returns to the page before this one, in or outside the site
 * (not-found D4). It's there only when such a page exists. Until the browser
 * can say, it's hidden from everyone but keeps its space, so nothing moves
 * when it appears, and nobody meets a button that does nothing.
 */
export const BackButton = function BackButton({ label }: BackButtonProps) {
  const { buttonProps, canGoBack } = useBackButton();

  if (canGoBack === false) {
    return null;
  }

  return (
    <div
      className={styles['back-button']}
      data-pending={canGoBack === undefined ? 'true' : undefined}
    >
      <Button
        {...buttonProps}
        iconLeading={ArrowLeftIcon}
        intent="strong"
        size="m"
        type="button"
        variant="outlined"
      >
        {label}
      </Button>
    </div>
  );
};
