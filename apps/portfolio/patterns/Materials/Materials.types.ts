import type { IconComponent } from '@dy/react';

/** One of the materials: a file to download or a page of this site. */
export interface MaterialsItem {
  href: string;
  /** Decorative: the label names the item (A11Y-08). */
  icon: IconComponent;
  /** Set for a file to download, and left out for a page link. */
  isDownload?: boolean;
  /** A download's label names its format and size (about D13). */
  label: string;
}

export interface MaterialsContent {
  description: string;
  /** The `h2`'s id, which names PageAside's region (about D7). */
  id: string;
  items: MaterialsItem[];
  title: string;
}

export interface MaterialsProps {
  /** The links, in order; `about.materials`' header goes to PageAside. */
  items: MaterialsItem[];
}
