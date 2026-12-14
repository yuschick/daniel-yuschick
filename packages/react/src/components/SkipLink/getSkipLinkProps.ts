import { mergeProps } from '@package-internal/utils/mergeProps';

import type { AnchorProps } from '../Anchor';
import styles from './SkipLink.module.css';
import type {
  GetSkipLinkPropsOptions,
  GetSkipLinkPropsReturn,
} from './SkipLink.types';

/**
 * Holds the fixed look of the Anchor and the prop merging for a SkipLink
 * (RX-09), which isn't exported from `index.ts`. It's a plain function, not a
 * hook, because it calls no React hook.
 *
 * @param options - The resolved `href` and the consumer's remaining attributes.
 * @returns The finished props for the Anchor and the root `<div>`.
 */
export function getSkipLinkProps({
  anchorAndHTMLAttributes,
  href,
}: GetSkipLinkPropsOptions): GetSkipLinkPropsReturn {
  const internalProps = {
    href,
    intent: 'brand',
    size: 's',
    variant: 'filled',
  } satisfies Pick<AnchorProps, 'href' | 'intent' | 'size' | 'variant'>;

  const mergedProps = mergeProps(internalProps, anchorAndHTMLAttributes);

  return {
    anchorProps: mergedProps,
    rootProps: { className: styles['skip-link'] },
  };
}
