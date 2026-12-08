import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { ArrowRightIcon } from '@dy/icons/react';
import { Anchor, Card, Heading, Icon, Typography } from '@dy/react';

import styles from './ContactRoute.module.css';
import type { ContactRouteProps } from './ContactRoute.types';

/**
 * One way to get in touch: a decorative icon, the route's `h3`, a description
 * and one or two actions, the first filled and a second outlined
 * (home-sections, ContactRoute).
 */
export const ContactRoute = function ContactRoute({
  route: { actions, description, icon, title },
}: ContactRouteProps) {
  const [primary, secondary] = actions;

  return (
    <Card>
      <Card.Title>
        <div className={cx('stack', styles.title)}>
          <Icon icon={icon} size="m" />
          <Heading as="h3" intent="strong" size="s">
            {title}
          </Heading>
        </div>
      </Card.Title>
      <Card.Content>
        <Typography size="m">{description}</Typography>
      </Card.Content>
      <Card.Actions>
        <div className={styles.actions}>
          <div className={cx('cluster', styles['action-list'])}>
            <Anchor
              as={Link}
              href={primary.href}
              iconTrailing={linkIcon({
                href: primary.href,
                icon: ArrowRightIcon,
              })}
              intent="brand"
              size="s"
              variant="filled"
            >
              {primary.label}
            </Anchor>
            {secondary && (
              <Anchor
                as={Link}
                href={secondary.href}
                iconTrailing={linkIcon({
                  href: secondary.href,
                  icon: ArrowRightIcon,
                })}
                intent="strong"
                size="s"
                variant="outlined"
              >
                {secondary.label}
              </Anchor>
            )}
          </div>
        </div>
      </Card.Actions>
    </Card>
  );
};
