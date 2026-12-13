'use client';

import { TableOfContents } from '@portfolio-patterns/TableOfContents';
import { useCallback } from 'react';

import { ChevronDownIcon } from '@dy/icons/react';
import type { PopoverTriggerRenderProps } from '@dy/react';
import { Button, Popover, usePopover } from '@dy/react';

import type { ContentsBarProps } from './Contents.types';
import styles from './ContentsBar.module.css';
import { useCurrentSection } from './useCurrentSection';
import { useIsReading } from './useIsReading';

/**
 * The contents while the article is being read: a bar under the header that
 * names the current section and opens the same list (article D10, D11). It
 * sticks inside its parent, so it leaves with the article. It's hidden, and
 * out of the tab order, until the intro's own list has scrolled away.
 */
export const ContentsBar = function ContentsBar({
  items,
  label,
}: ContentsBarProps) {
  const store = usePopover();
  const { currentItem } = useCurrentSection({ items });
  const { barRef, isReading } = useIsReading();
  const currentTitle = currentItem?.title;

  const renderTrigger = useCallback(
    (props: PopoverTriggerRenderProps) => (
      <Button
        {...props}
        aria-label={
          currentTitle === undefined ? label : `${label}: ${currentTitle}`
        }
        iconLeading={ChevronDownIcon}
        intent="subtle"
        size="s"
        type="button"
        variant="ghost"
      >
        <span className={styles.trigger}>
          <span
            className={styles.label}
            data-has-current={currentTitle === undefined ? undefined : 'true'}
          >
            {label}
          </span>
          {currentTitle !== undefined && (
            <span className={styles.current}>{currentTitle}</span>
          )}
        </span>
      </Button>
    ),
    [currentTitle, label],
  );

  return (
    <div
      className={styles['contents-bar']}
      data-contents-bar=""
      data-shown={isReading || store.isOpen ? 'true' : undefined}
      ref={barRef}
    >
      <div className={styles.content}>
        <Popover placement="bottom-start" store={store}>
          <Popover.Trigger render={renderTrigger} />
          <Popover.Content>
            <TableOfContents
              currentId={currentItem?.id}
              items={items}
              onSelect={store.close}
            />
          </Popover.Content>
        </Popover>
      </div>
    </div>
  );
};
