'use client';

import type { ColorScheme } from '@portfolio-utils/colorScheme';

import { IconButton } from '@dy/react';

import { ThemeIcon } from './ThemeIcon';
import styles from './ThemeToggle.module.css';
import { useColorScheme } from './useColorScheme';

/** The button's name on each theme: what pressing it does. */
const LABELS = {
  dark: 'Switch to light theme',
  light: 'Switch to dark theme',
} as const satisfies Record<ColorScheme, string>;

/**
 * Switches the site between its light and dark themes (home-shell D20). The
 * site follows the device until it's pressed. Its name says what it does and
 * changes with the theme, so it has no `aria-pressed`.
 */
export const ThemeToggle = function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useColorScheme();

  return (
    <span className={styles['theme-toggle']}>
      <IconButton
        aria-label={LABELS[colorScheme]}
        icon={ThemeIcon}
        intent="subtle"
        onClick={toggleColorScheme}
        variant="ghost"
      />
    </span>
  );
};
