import { cx } from '@portfolio-utils/cx';

import type { IconComponentProps } from '@dy/icons/react';
import { MoonIcon, SunIcon } from '@dy/icons/react';

import styles from './ThemeToggle.module.css';

/**
 * A sun on the dark theme and a moon on the light one: what pressing the
 * toggle brings. Both are in the HTML and CSS shows one, so the glyph is right
 * on the first paint, before the page knows the theme in JavaScript.
 */
export const ThemeIcon = function ThemeIcon({ className }: IconComponentProps) {
  return (
    <span className={cx(className, styles.icon)}>
      <SunIcon className={styles.sun} />
      <MoonIcon className={styles.moon} />
    </span>
  );
};
