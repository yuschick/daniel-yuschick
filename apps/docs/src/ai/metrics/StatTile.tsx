import styles from './metrics.module.css';

export interface StatTileProps {
  /** What the value means or where it comes from. */
  detail: string;
  /** Sentence case, no colon. */
  label: string;
  value: string;
}

/** One headline number. The label comes first so it's read before the value. */
export const StatTile = function StatTile({
  detail,
  label,
  value,
}: StatTileProps) {
  return (
    <div className={styles.tile}>
      <dt className={styles['tile-label']}>{label}</dt>
      <dd className={styles['tile-value']}>{value}</dd>
      <dd className={styles['tile-detail']}>{detail}</dd>
    </div>
  );
};
