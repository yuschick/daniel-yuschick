import { cx } from '@portfolio-utils/cx';
import type { CSSProperties } from 'react';

import styles from './LogoWall.module.css';
import type { LogoWallProps } from './LogoWall.types';

/**
 * Good company's logos: a centred, wrapping list, one logo per item. Each logo
 * is a named image whose single-colour file is a mask over a token fill, so
 * one asset serves light, dark and forced colours (home-sections, LogoWall).
 */
export const LogoWall = function LogoWall({
  logos,
  size = 'm',
}: LogoWallProps) {
  return (
    <ul
      className={cx('cluster', styles['logo-wall'], styles[`size-${size}`])}
      role="list"
    >
      {logos.map((logo) => {
        // The file and its aspect ratio come from the import, so the size can't drift from the asset.
        const logoStyle: CSSProperties & Record<`--${string}`, string> = {
          '--logo-wall-aspect-ratio': `${String(logo.src.width)} / ${String(logo.src.height)}`,
          '--logo-wall-image': `url("${logo.src.src}")`,
        };

        return (
          <li key={logo.name}>
            <span
              aria-label={logo.name}
              className={styles.logo}
              role="img"
              style={logoStyle}
            />
          </li>
        );
      })}
    </ul>
  );
};
