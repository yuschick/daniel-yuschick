import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Anchor.module.css';
import type {
  GetAnchorPropsOptions,
  GetAnchorPropsReturn,
} from './Anchor.types';

// The leading space separates this from the label in the accessible name. It
// stays inside the hidden text so an inline link shows no extra space (D19).
const DOWNLOAD_TEXT = ' (downloads file)';
const NEW_TAB_TEXT = ' (opens in new tab)';

/** The Icon size for each size of the default form, as on Button (D24). */
const ICON_SIZES = {
  l: 'l',
  m: 'l',
  s: 's',
} satisfies Record<
  GetAnchorPropsOptions['size'],
  GetAnchorPropsReturn['iconProps']['size']
>;

function getHiddenText({
  htmlAttributes,
}: Pick<GetAnchorPropsOptions, 'htmlAttributes'>): string | undefined {
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    target,
  } = htmlAttributes;
  // React types `download` as `any`, so it's narrowed here.
  const download: unknown = htmlAttributes.download;

  // A consumer label is the name, so appended text would be ignored or contradict it (D12).
  // A blank one names nothing, so the browser falls back to the content, which keeps the text (D41).
  const hasConsumerLabel = [ariaLabel, ariaLabelledBy].some(
    (label) => label !== undefined && label.trim() !== '',
  );
  if (hasConsumerLabel) {
    return undefined;
  }
  if (download !== undefined && download !== false) {
    return DOWNLOAD_TEXT;
  }
  return target === '_blank' ? NEW_TAB_TEXT : undefined;
}

/**
 * Holds the DOM computation and class resolution for an Anchor (RX-09), which
 * isn't exported from `index.ts`. It's a plain function, not a hook, because it
 * calls no React hook.
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the `<a>`, its label, its icon slot and Icon, and the hidden text.
 */
export function getAnchorProps({
  href,
  htmlAttributes,
  iconLeading,
  intent,
  size,
  variant,
}: GetAnchorPropsOptions): GetAnchorPropsReturn {
  const isInline = variant === 'inline';
  // An anchor has at most one icon (D23), so the leading icon decides the side.
  const iconSide = iconLeading ? 'leading' : 'trailing';

  const internalProps = {
    href,
    className: cx(
      styles.anchor,
      styles[`variant-${variant}`],
      styles[`intent-${intent}`],
      // Inline links take no size (D28), so the RX-03 default is ignored there.
      !isInline && styles[`size-${size}`],
    ),
  } satisfies React.ComponentPropsWithoutRef<'a'>;

  return {
    anchorProps: mergeProps(internalProps, htmlAttributes),
    hiddenText: getHiddenText({ htmlAttributes }),
    // The inline form's icon is 1em, so it scales with the inherited font size (D26).
    iconProps: { size: isInline ? 'inherit' : ICON_SIZES[size] },
    iconSlotProps: {
      'aria-hidden': 'true',
      className: styles[`icon-${iconSide}`],
    },
    labelProps: { className: styles.label },
  };
}
