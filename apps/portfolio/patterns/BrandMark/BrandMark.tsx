import styles from './BrandMark.module.css';

/**
 * The oversized initials behind the Hero and the brand Sections. Decoration
 * only: it's hidden from assistive technology and from forced colours. Its
 * parent places it, in an `aria-hidden` decoration wrapper (home-sections,
 * BrandMark's Placement).
 */
export const BrandMark = function BrandMark() {
  return <span aria-hidden="true" className={styles['brand-mark']} />;
};
