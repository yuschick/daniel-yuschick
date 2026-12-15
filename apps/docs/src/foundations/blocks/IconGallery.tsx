import { Unstyled } from '@storybook/addon-docs/blocks';
import { useId, useState } from 'react';

import * as iconModule from '@dy/icons/react';
import type { IconComponent } from '@dy/icons/react';
import { Announcer, CopyButton, Icon } from '@dy/react';

import styles from './blocks.module.css';

interface IconEntry {
  /** The component's name, such as `ArrowLeftIcon`. */
  componentName: string;
  icon: IconComponent;
  /** Lucide's name for the glyph, such as `arrow left`, for searching. */
  searchName: string;
}

function isIconEntry(
  entry: [string, unknown],
): entry is [string, IconComponent] {
  return entry[0].endsWith('Icon') && typeof entry[1] === 'function';
}

/** Every icon @dy/icons ships, in the order its barrel exports them. */
const ICONS: IconEntry[] = Object.entries(iconModule)
  .filter(isIconEntry)
  .map(([componentName, icon]) => ({
    componentName,
    icon,
    searchName: componentName
      .replace(/Icon$/, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase(),
  }));

function matchesQuery({ entry, query }: { entry: IconEntry; query: string }) {
  const normalizedQuery = query.trim().toLowerCase().replace(/[-_]/g, ' ');
  return (
    entry.searchName.includes(normalizedQuery) ||
    entry.componentName.toLowerCase().includes(normalizedQuery)
  );
}

function describeResults({ count, query }: { count: number; query: string }) {
  if (query.trim() === '') {
    return `${String(ICONS.length)} icons`;
  }
  if (count === 0) {
    return `No icons match "${query.trim()}"`;
  }
  return `${String(count)} of ${String(ICONS.length)} icons match "${query.trim()}"`;
}

/**
 * Every icon, searchable by name, each with a button that copies its import.
 * The result count is a status, so a screen reader hears what the search
 * left without leaving the field.
 */
export const IconGallery = function IconGallery() {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const results = ICONS.filter((entry) => matchesQuery({ entry, query }));

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return (
    <Unstyled>
      {/* CopyButton says "Copied" through an Announcer, as it would in an app */}
      <Announcer>
        <div className={styles.block}>
          <div className={styles['icon-search']}>
            <label htmlFor={searchId}>Search icons</label>
            <input
              id={searchId}
              className={styles['icon-search-input']}
              type="search"
              autoComplete="off"
              value={query}
              onChange={handleChange}
            />
          </div>
          <p role="status" className={styles['icon-results']}>
            {describeResults({ count: results.length, query })}
          </p>
          {results.length > 0 && (
            <ul className={styles['icon-grid']}>
              {results.map(({ componentName, icon }) => (
                <li key={componentName} className={styles['icon-tile']}>
                  <Icon icon={icon} size="xl" />
                  <code className={styles['icon-name']}>{componentName}</code>
                  <CopyButton
                    aria-label={`Copy import: ${componentName}`}
                    copiedAriaLabel={`Copied: ${componentName}`}
                    text={`import { ${componentName} } from '@dy/icons/react';`}
                    variant="ghost"
                  >
                    Copy import
                  </CopyButton>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Announcer>
    </Unstyled>
  );
};
