import { DocsContext } from '@storybook/addon-docs/blocks';
import { use } from 'react';
import { NAVIGATE_URL } from 'storybook/internal/core-events';

import styles from './metrics.module.css';

export interface DocsLinkProps {
  children: React.ReactNode;
  /** The docs entry's id, such as `ai-skills-spec--documentation`. */
  docsId: string;
}

/**
 * A link to another docs page. It navigates inside Storybook, and still works
 * as a plain link when it's opened in a new tab.
 */
export const DocsLink = function DocsLink({ children, docsId }: DocsLinkProps) {
  const { channel } = use(DocsContext);
  const path = `?path=/docs/${docsId}`;

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    channel.emit(NAVIGATE_URL, path);
  };

  return (
    <a
      className={styles.link}
      href={`./${path}`}
      target="_top"
      onClick={handleClick}
    >
      {children}
    </a>
  );
};
