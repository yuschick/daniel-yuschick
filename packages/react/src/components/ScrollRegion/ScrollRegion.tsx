'use client';

import type { ScrollRegionProps } from './ScrollRegion.types';
import { useScrollRegion } from './useScrollRegion';

export const ScrollRegion = function ScrollRegion({
  ref: externalRef,
  'aria-label': ariaLabel,
  children,
  ...htmlAttributes
}: ScrollRegionProps) {
  const { contentProps, regionProps } = useScrollRegion({
    ariaLabel,
    externalRef,
    htmlAttributes,
  });

  return (
    <div {...regionProps}>
      <div {...contentProps}>{children}</div>
    </div>
  );
};
