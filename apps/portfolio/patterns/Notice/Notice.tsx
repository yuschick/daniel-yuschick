import { cx } from '@portfolio-utils/cx';

import { CheckIcon, CircleAlertIcon } from '@dy/icons/react';
import { Icon, type IconComponent, Typography } from '@dy/react';

import styles from './Notice.module.css';
import type { NoticeProps } from './Notice.types';
import { useNotice } from './useNotice';

const ICONS = {
  negative: CircleAlertIcon,
  positive: CheckIcon,
} satisfies Record<NoticeProps['intent'], IconComponent>;

/**
 * A message about what just happened: an icon, a title and text. It's a group
 * named by its title, with no live role, so whatever renders it announces it
 * through Announcer or moves focus to it (contact D14).
 */
export const Notice = function Notice({
  ref: externalRef,
  children,
  intent,
  title,
}: NoticeProps) {
  const { rootProps, titleProps } = useNotice();

  return (
    <div
      {...rootProps}
      className={cx(styles.notice, styles[`intent-${intent}`])}
      ref={externalRef}
    >
      <span className={styles.icon}>
        <Icon icon={ICONS[intent]} size="m" />
      </span>
      <div className={cx('stack', styles.content)}>
        <Typography {...titleProps} size="m" weight="strong">
          {title}
        </Typography>
        {children}
      </div>
    </div>
  );
};
