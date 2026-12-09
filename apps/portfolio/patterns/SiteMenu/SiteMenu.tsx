'use client';

import { site } from '@portfolio-content/site';
import { Link } from '@portfolio-patterns/Link';
import { SiteNavigation } from '@portfolio-patterns/SiteNavigation';
import { cx } from '@portfolio-utils/cx';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { MenuIcon, XIcon } from '@dy/icons/react';
import type { PopoverTriggerRenderProps, PopoverTriggerState } from '@dy/react';
import { Anchor, IconButton, Popover, usePopover } from '@dy/react';

import styles from './SiteMenu.module.css';
import { useCloseOnNavigation } from './useCloseOnNavigation';
import { useCloseWhenHidden } from './useCloseWhenHidden';

/**
 * The menu button: a subtle ghost IconButton, as Figma's SiteHeader draws it,
 * whose glyph swaps to an x while the panel is shown. Declared once at module
 * level, so the trigger's `render` stays stable.
 */
const renderMenuTrigger = (
  props: PopoverTriggerRenderProps,
  { isOpen }: PopoverTriggerState,
) => (
  <IconButton
    {...props}
    aria-label="Menu"
    icon={isOpen ? XIcon : MenuIcon}
    intent="subtle"
    variant="ghost"
  />
);

/**
 * The narrow header's menu: a Popover holding a second SiteNavigation and the
 * call to action. It's one client island because `Popover.Trigger`'s `render`
 * is a function, which a Server Component can't pass (home-shell D9). The
 * panel opens through the native `popover` attribute, so it works before
 * hydration. It closes itself when the header widens past the collapse, so it
 * never reappears already open (useCloseWhenHidden), and when the route
 * changes, since the layout that holds it stays mounted (useCloseOnNavigation).
 */
export const SiteMenu = function SiteMenu() {
  const store = usePopover();
  const pathname = usePathname();
  // A state setter as the ref callback, so the observer starts once it mounts
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null);

  useCloseWhenHidden({ element: rootElement, store });
  useCloseOnNavigation({ pathname, store });

  return (
    <div ref={setRootElement}>
      <Popover placement="bottom-end" store={store}>
        <Popover.Trigger render={renderMenuTrigger} />
        <Popover.Content>
          {/* The stack's default stretch gives the CTA the full inline size (D1). */}
          <div className={cx('stack', styles.menu)}>
            <SiteNavigation />
            <Anchor
              as={Link}
              href={site.cta.href}
              intent="brand"
              size="m"
              variant="filled"
            >
              {site.cta.label}
            </Anchor>
          </div>
        </Popover.Content>
      </Popover>
    </div>
  );
};
