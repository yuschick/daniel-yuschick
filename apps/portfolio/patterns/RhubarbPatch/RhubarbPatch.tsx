import rhubarbPatch from '@portfolio-assets/rhubarb-patch.png';
import Image from 'next/image';

import styles from './RhubarbPatch.module.css';

/**
 * The 404's painting of a rhubarb patch at night, as PageMain's backdrop
 * (not-found D3). Wide, it fills the band behind the copy and keeps its
 * leaves clear of it. Narrow, it's a row of its own below the copy. It's
 * decoration: the copy already says what's in it.
 */
export const RhubarbPatch = function RhubarbPatch() {
  return (
    <div aria-hidden="true" className={styles['rhubarb-patch']}>
      <div className={styles.scene}>
        <div className={styles.painting}>
          <Image
            alt=""
            className={styles.image}
            fetchPriority="high"
            loading="eager"
            sizes="(width < 60rem) max(100vw, 54rem), 100vw"
            src={rhubarbPatch}
          />
        </div>
      </div>
    </div>
  );
};
