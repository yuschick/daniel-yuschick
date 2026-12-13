import type { ReactNode, RefCallback } from 'react';

export interface ScrollRegionProps {
  /** The content that may be wider than its container, in one element. */
  children: ReactNode;
  /** What the content is, which names the region while it scrolls. */
  label: string;
}

export interface UseScrollRegionOptions {
  label: string;
}

export interface UseScrollRegionReturn {
  /** The region's props, which make it a focus stop only while it scrolls. */
  regionProps: {
    'aria-label'?: string;
    ref: RefCallback<HTMLDivElement>;
    role?: 'region';
    tabIndex?: 0;
  };
}
