'use client';

import { useInoperable } from '@package-internal/hooks/useInoperable';
import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './IconButton.module.css';
import type {
  UseIconButtonOptions,
  UseIconButtonReturn,
} from './useIconButton.types';

/** The Icon size for each IconButton size, which steps with it as Figma sets them (D5). */
const ICON_SIZES = {
  l: 'l',
  m: 'm',
  s: 's',
} satisfies Record<
  UseIconButtonOptions['size'],
  UseIconButtonReturn['iconProps']['size']
>;

/**
 * Holds the DOM computation, ARIA calculation and class resolution for an
 * IconButton (RX-09), which isn't exported from `index.ts`.
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the `<button>` and its Icon.
 */
export function useIconButton({
  ariaDisabled,
  buttonRef,
  disabled,
  htmlAttributes,
  intent,
  isDisabled,
  onClick,
  onClickCapture,
  onDoubleClick,
  onMouseDown,
  onMouseUp,
  onPointerDown,
  onPointerUp,
  size,
  variant,
}: UseIconButtonOptions): UseIconButtonReturn {
  // Resolves disabled, guards the click (which also covers Enter and Space)
  // and leaves out the other activation-derived handlers while disabled, so
  // focus on click stays native and tooltips still work (D2, D8).
  const { inoperableProps } = useInoperable({
    ariaDisabled,
    disabled,
    isDisabled,
    onClick,
    onClickCapture,
    onDoubleClick,
    onMouseDown,
    onMouseUp,
    onPointerDown,
    onPointerUp,
  });

  const internalProps = {
    ref: buttonRef,
    type: 'button',
    className: cx(
      styles['icon-button'],
      styles[`intent-${intent}`],
      styles[`size-${size}`],
      styles[`variant-${variant}`],
    ),
    ...inoperableProps,
  } satisfies React.ComponentPropsWithRef<'button'>;

  return {
    buttonProps: mergeProps(internalProps, htmlAttributes),
    iconProps: { size: ICON_SIZES[size] },
  };
}
