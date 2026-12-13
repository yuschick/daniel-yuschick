'use client';

import { TableOfContents } from '@portfolio-patterns/TableOfContents';

import type { ContentsProps } from './Contents.types';
import { useCurrentSection } from './useCurrentSection';

/** The contents list in the intro, marking the section being read (article D9). */
export const Contents = function Contents({ items }: ContentsProps) {
  const { currentItem } = useCurrentSection({ items });

  return <TableOfContents currentId={currentItem?.id} items={items} />;
};
