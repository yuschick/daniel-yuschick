import { Anchor } from '../Anchor';
import { getSkipLinkProps } from './getSkipLinkProps';
import type { SkipLinkProps } from './SkipLink.types';

export const SkipLink = function SkipLink({
  // Intentionally `undefined` by default: no ref is attached (RX-03).
  ref: externalRef,
  as = 'a',
  children = 'Skip to content',
  href = '#main',
  ...anchorAndHTMLAttributes
}: SkipLinkProps) {
  const { anchorProps, rootProps } = getSkipLinkProps({
    anchorAndHTMLAttributes,
    href,
  });

  return (
    <div {...rootProps}>
      <Anchor ref={externalRef} as={as} {...anchorProps}>
        {children}
      </Anchor>
    </div>
  );
};
