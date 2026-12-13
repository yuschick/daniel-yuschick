import styles from './ViewTop.module.css';

/**
 * Marks the top of the page for a view inside a shared layout. After a
 * navigation Next scrolls to the first element of the part that changed,
 * which here is the section below the sub-navigation, so a link to Writing
 * would skip its intro. This empty element comes first instead, and sits at
 * the top of PageMain (writing D8). It also leads the section, whose gap the
 * sub-navigation already gave it.
 */
export const ViewTop = function ViewTop() {
  return <div className={styles['view-top']} data-leads-section="" />;
};
