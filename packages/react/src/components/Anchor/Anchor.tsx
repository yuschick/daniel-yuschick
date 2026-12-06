import { VisuallyHidden } from '@package-internal/components/VisuallyHidden';

import { Icon } from '../Icon';
import type { AnchorProps } from './Anchor.types';
import { getAnchorProps } from './getAnchorProps';

export const Anchor = function Anchor({
  ref: externalRef,
  as = 'a',
  children,
  href,
  // Intentionally `undefined` by default: no icon renders (RX-03).
  iconLeading,
  iconTrailing,
  intent = 'brand',
  size = 'm',
  variant = 'filled',
  ...htmlAttributes
}: AnchorProps) {
  const { anchorProps, hiddenText, iconProps, iconSlotProps, labelProps } =
    getAnchorProps({
      href,
      htmlAttributes,
      iconLeading,
      intent,
      size,
      variant,
    });
  // JSX treats a lowercase name as an intrinsic tag, so the root needs a PascalCase name.
  // `'a'` and a component get the same finished props, ref and children (D38, D39).
  const AnchorRoot = as;

  return (
    <AnchorRoot
      ref={externalRef}
      // `anchorProps` already holds this value. It's repeated because the type and the linter can't see into a spread.
      href={href}
      {...anchorProps}
    >
      {iconLeading ? (
        <span {...iconSlotProps}>
          <Icon icon={iconLeading} {...iconProps} />
        </span>
      ) : null}
      <span {...labelProps}>
        {children}
        {hiddenText ? <VisuallyHidden>{hiddenText}</VisuallyHidden> : null}
      </span>
      {iconTrailing ? (
        <span {...iconSlotProps}>
          <Icon icon={iconTrailing} {...iconProps} />
        </span>
      ) : null}
    </AnchorRoot>
  );
};
