import { Link, linkIcon } from '@portfolio-patterns/Link';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor } from '@dy/react';

import styles from './PageAction.module.css';
import type { PageActionProps } from './PageAction.types';

/**
 * A page's one call to action, in its PageLayout: its own width at the
 * column's start, and the column's full width once the layout is narrow
 * (writing D17). Work, Speaking and Writing share it.
 */
export const PageAction = function PageAction({ action }: PageActionProps) {
  const { href, label } = action;

  return (
    <div className={styles['page-action']}>
      <Anchor
        as={Link}
        href={href}
        iconTrailing={linkIcon({ href, icon: ArrowRightIcon })}
        intent="brand"
        size="l"
        variant="filled"
      >
        {label}
      </Anchor>
    </div>
  );
};
