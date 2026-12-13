import type { PlacedBlock } from '@portfolio-content/articles';
import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

export type ArticleBlockProps = PlacedBlock;

export interface OwnWidthProps {
  children: ReactNode;
  media: StaticImageData;
}
