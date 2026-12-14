import { AccentRule } from '@portfolio-patterns/AccentRule';
import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Heading, Typography } from '@dy/react';

import styles from './SectionHeader.module.css';
import type { SectionHeaderProps } from './SectionHeader.types';

/**
 * A section's title block: the `h2`, an accent rule, a description and an
 * optional action. Only Section renders it, so the `h2`'s id and the section's
 * `aria-labelledby` come from one prop (home-shell D16).
 *
 * The title and the action share a row, and stack once the header's
 * container is too narrow for both. The action stays after the description in
 * the DOM and on screen at every width (D14).
 */
export const SectionHeader = function SectionHeader({
  action,
  description,
  id,
  isFocusTarget = false,
  isInverse = false,
  title,
}: SectionHeaderProps) {
  return (
    <div className={styles['section-header']}>
      <div className={styles.row}>
        <div className={cx('stack', styles.title)}>
          <Heading
            as="h2"
            id={id}
            intent="strong"
            size="m"
            tabIndex={isFocusTarget ? -1 : undefined}
          >
            {title}
          </Heading>
          <AccentRule />
          {description && (
            <Typography intent={isInverse ? 'strong' : 'subtle'} size="l">
              {description}
            </Typography>
          )}
        </div>
        {action && (
          // In the column, the row stretches this wrapper and its stack stretches the action (D14)
          <div className="stack">
            {action.kind === 'link' ? (
              <Anchor
                as={Link}
                href={action.href}
                iconTrailing={linkIcon({
                  href: action.href,
                  icon: ArrowRightIcon,
                })}
                intent="strong"
                size="m"
                variant="ghost"
              >
                {action.label}
              </Anchor>
            ) : (
              <Anchor
                as={Link}
                href={action.href}
                iconTrailing={linkIcon({
                  href: action.href,
                  icon: ArrowRightIcon,
                })}
                intent={isInverse ? 'strong' : 'brand'}
                size="m"
                variant="filled"
              >
                {action.label}
              </Anchor>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
