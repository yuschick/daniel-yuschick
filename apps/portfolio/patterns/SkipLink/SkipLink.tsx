import { Link } from '@portfolio-patterns/Link';

import { Anchor } from '@dy/react';

import styles from './SkipLink.module.css';

/**
 * The page's first focusable element: a link past the repeated header to
 * `main` (2.4.1 Bypass Blocks). Visually hidden until it's focused (D8).
 */
export const SkipLink = function SkipLink() {
  return (
    <div className={styles['skip-link']}>
      <Anchor as={Link} href="#main" intent="brand" size="s" variant="filled">
        Skip to content
      </Anchor>
    </div>
  );
};
