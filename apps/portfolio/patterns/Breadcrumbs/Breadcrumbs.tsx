import { Link } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';

import { Anchor, Typography } from '@dy/react';

import styles from './Breadcrumbs.module.css';
import type { BreadcrumbsProps } from './Breadcrumbs.types';

/**
 * Where a page sits in the site, following the APG's breadcrumb pattern: a
 * `nav` named "Breadcrumb" holding an ordered list of links, then the current
 * page as text (case-study D4). It takes the eyebrow's place in PageIntro, so
 * it has the eyebrow's type. The separators are decoration.
 */
export const Breadcrumbs = function Breadcrumbs({
  ancestors,
  current,
}: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cx('cluster', styles.list)} role="list">
        {ancestors.map(({ href, label }, index) => (
          <li className={cx('cluster', styles.item)} key={href}>
            <Typography
              as="span"
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              <Anchor as={Link} href={href} intent="brand" variant="inline">
                {label}
              </Anchor>
            </Typography>
            {(current !== undefined || index < ancestors.length - 1) && (
              <Typography
                aria-hidden="true"
                as="span"
                intent="subtle"
                size="s"
                weight="strong"
              >
                /
              </Typography>
            )}
          </li>
        ))}
        {current !== undefined && (
          <li className={cx('cluster', styles.item)}>
            <Typography
              aria-current="page"
              as="span"
              casing="uppercase"
              intent="brand"
              size="s"
              weight="strong"
            >
              {current}
            </Typography>
          </li>
        )}
      </ol>
    </nav>
  );
};
