import type { ArticleBlock, PlacedBlock } from '@portfolio-content/articles';
import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

export type ArticleBlockProps = PlacedBlock;

export interface ArticleTableProps {
  table: Extract<ArticleBlock, { kind: 'table' }>;
}

export interface OwnWidthProps {
  children: ReactNode;
  media: StaticImageData;
}
