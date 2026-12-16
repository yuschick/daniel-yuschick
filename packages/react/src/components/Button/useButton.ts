'use client';

import { useInoperable } from '@package-internal/hooks/useInoperable';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Button.module.css';
import type { UseButtonOptions, UseButtonReturn } from './useButton.types';

/** The Icon size for each Button size, as Figma sets them (D38). */
const ICON_SIZES = {
  l: 'l',
  m: 'l',
  s: 's',
} satisfies Record<
  UseButtonOptions['size'],
  UseButtonReturn['iconProps']['size']
>;

/**
 * Holds the DOM computation, ARIA calculation and class resolution for a Button
 * (RX-09), which isn't exported from `index.ts`.
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the `<button>`, its two layers, its label `<span>`, its Icon and its pending indicator, and the pending layer's label.
 */
export function useButton({
  ariaDisabled,
  buttonRef,
  children,
  disabled,
  htmlAttributes,
  intent,
  isDisabled,
  isPending,
  onClick,
  onClickCapture,
  onDoubleClick,
  onMouseDown,
  onMouseUp,
  onPointerDown,
  onPointerUp,
  pendingText,
  size,
  variant,
}: UseButtonOptions): UseButtonReturn {
  // Resolves disabled, guards the click (which also covers Enter and Space,
  // D28) and leaves out the other activation-derived handlers while disabled or
  // pending, so focus on click stays native and tooltips still work (D57, D64,
  // D67). While pending it also marks the button busy (D75).
  const { inoperableProps } = useInoperable({
    ariaDisabled,
    disabled,
    isDisabled,
    isPending,
    onClick,
    onClickCapture,
    onDoubleClick,
    onMouseDown,
    onMouseUp,
    onPointerDown,
    onPointerUp,
  });

  // An empty or whitespace-only pendingText counts as unset, so a pending
  // button is never left without a name (D80).
  const hasPendingText = Boolean(pendingText?.trim());

  const internalProps = {
    ref: buttonRef,
    type: 'button',
    className: cx(
      styles.button,
      styles[`intent-${intent}`],
      styles[`size-${size}`],
      styles[`variant-${variant}`],
    ),
    ...inoperableProps,
  } satisfies React.ComponentPropsWithRef<'button'>;

  // Only Button sets these, from isPending, so they're set after the merge and
  // a consumer's own values never reach the DOM (D83).
  const pendingAttributes = {
    'aria-busy': inoperableProps['aria-busy'],
    'data-pending': inoperableProps['data-pending'],
  };

  return {
    buttonProps: {
      ...mergeProps(internalProps, htmlAttributes),
      ...pendingAttributes,
    },
    iconProps: { size: ICON_SIZES[size] },
    labelProps: { className: styles.label },
    pendingIndicatorProps: { className: styles['pending-indicator'] },
    pendingLabel: hasPendingText ? pendingText : children,
    // Without pendingText, the pending layer renders only while pending (D80).
    // `data-pending` hides whichever layer is inactive (D79, CSS-06).
    pendingLayerProps:
      hasPendingText || isPending
        ? { className: cx(styles.layer, styles['layer-pending']) }
        : null,
    restingLayerProps: { className: cx(styles.layer, styles['layer-resting']) },
  };
}
