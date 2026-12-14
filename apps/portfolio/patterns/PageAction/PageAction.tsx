import { Link, linkIcon } from '@portfolio-patterns/Link';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import styles from './PageAction.module.css';
import type { PageActionProps } from './PageAction.types';

/** Each variant's look: the main action is brand and large, one beside it isn't. */
const LOOKS = {
  filled: { intent: 'brand', size: 'l' },
  outlined: { intent: 'strong', size: 'm' },
} as const;

/**
 * A call to action in a PageLayout: its own width at the column's start, and
 * the column's full width once the layout is narrow (writing D17).
 */
export const PageAction = function PageAction({
  action,
  variant = 'filled',
}: PageActionProps) {
  const { href, label } = action;

  return (
    <div className={styles['page-action']}>
      <Anchor
        as={Link}
        href={href}
        iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}
        {...LOOKS[variant]}
        variant={variant}
      >
        {label}
      </Anchor>
    </div>
  );
};
