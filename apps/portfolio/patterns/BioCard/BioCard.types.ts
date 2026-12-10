/** A bio to copy (media-kit, BioCard). Its counts are derived (D5). */
export interface BioItem {
  /** The Copy button's visible label, such as "Copy short bio". */
  copyLabel: string;
  /** The bio, shown and copied as it is. */
  text: string;
  /** The card's `h3`. */
  title: string;
}

export interface BioCardProps {
  item: BioItem;
}
