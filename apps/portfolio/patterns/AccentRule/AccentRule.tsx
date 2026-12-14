import styles from './AccentRule.module.css';

/** The short brand rule under a page's or a section's title. Decoration only. */
export const AccentRule = function AccentRule() {
  return <span aria-hidden="true" className={styles['accent-rule']} />;
};
