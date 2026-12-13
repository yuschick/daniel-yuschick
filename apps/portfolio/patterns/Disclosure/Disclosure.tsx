import { linkName } from '@portfolio-patterns/Link';

import { ChevronRightIcon } from '@dy/icons/react';
import { Icon, Typography } from '@dy/react';

import styles from './Disclosure.module.css';
import type { DisclosureProps } from './Disclosure.types';

/**
 * A show and hide panel on native `<details>` and `<summary>`, closed on
 * load (work D6). The browser gives it its keyboard support, expanded state
 * and find-in-page. When the summary's text repeats on the page, `context`
 * names it uniquely, as repeated link text is (home-sections D5). An app
 * pattern until its needs are known; moving it to `@dy/react` needs its own
 * `/spec`.
 */
export const Disclosure = function Disclosure({
  children,
  context,
  defaultIsOpen = false,
  summary,
}: DisclosureProps) {
  return (
    <details className={styles.disclosure} open={defaultIsOpen}>
      <summary
        aria-label={
          context === undefined
            ? undefined
            : linkName({ context, label: summary })
        }
        className={styles.summary}
      >
        {/* Turned down while open, in CSS (D6) */}
        <span aria-hidden="true" className={styles.chevron}>
          <Icon icon={ChevronRightIcon} size="s" />
        </span>
        <Typography as="span" size="m" weight="strong">
          {summary}
        </Typography>
      </summary>
      <div className={styles.panel}>{children}</div>
    </details>
  );
};
