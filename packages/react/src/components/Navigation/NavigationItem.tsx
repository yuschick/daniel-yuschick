'use client';

import type { NavigationItemProps } from './Navigation.types';
import { useNavigationItem } from './useNavigationItem';

export const NavigationItem = function NavigationItem({
  ref: externalRef,
  as = 'a',
  children,
  href,
  ...htmlAttributes
}: NavigationItemProps) {
  const { anchorProps, labelProps } = useNavigationItem({
    href,
    htmlAttributes,
  });
  // JSX treats a lowercase name as an intrinsic tag, so the root needs a PascalCase name.
  // `'a'` and a component get the same finished props, ref and children (D23).
  const ItemRoot = as;

  return (
    <ItemRoot
      ref={externalRef}
      // `anchorProps` already holds this value. It's repeated because the type and the linter can't see into a spread.
      href={href}
      {...anchorProps}
    >
      <span {...labelProps}>{children}</span>
    </ItemRoot>
  );
};
