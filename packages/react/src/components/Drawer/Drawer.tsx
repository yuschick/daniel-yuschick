'use client';

import { createPortal } from 'react-dom';

import { XIcon } from '@dy/icons/react';

import { Heading } from '../Heading';
import { IconButton } from '../IconButton';
import type { DrawerProps } from './Drawer.types';
import { useDrawer } from './useDrawer';
import { useDrawerElement } from './useDrawerElement';

export const Drawer = function Drawer({
  ref: externalRef,
  // Intentionally `undefined` by default: the name is `title`, or `aria-label` alone (D6, D30).
  'aria-label': ariaLabel,
  children,
  defaultIsOpen = false,
  // Intentionally `undefined` by default: it's the native tooltip only, and never names the drawer (TS-01).
  htmlTitle,
  // Intentionally `undefined` by default: set, it makes the drawer controlled (RX-07).
  isOpen,
  mode = 'temporary',
  onIsOpenChange,
  placement = 'right',
  // Intentionally `undefined` by default: the drawer then renders into `document.body` (D5).
  renderInRef,
  // Intentionally `undefined` by default: set, it takes precedence over local state (RX-09).
  store,
  // Intentionally `undefined` by default: a drawer needs a `title` or an `aria-label` (D6).
  title,
  ...htmlAttributes
}: DrawerProps) {
  const localStore = useDrawer(
    isOpen === undefined
      ? { defaultIsOpen, onIsOpenChange }
      : { isOpen, onIsOpenChange },
  );
  const {
    closeButtonProps,
    contentProps,
    headerProps,
    headingProps,
    portalTarget,
    rootProps,
    titleProps,
    titleText,
  } = useDrawerElement({
    ariaLabel,
    externalRef,
    htmlAttributes,
    htmlTitle,
    mode,
    placement,
    renderInRef,
    store: store ?? localStore,
    title,
  });

  if (!portalTarget) {
    return null;
  }

  // The close button always sits on the viewport edge, so DOM order matches
  // the visual order (D2, A11Y-06).
  const closeButton = (
    <IconButton
      aria-label="Close"
      icon={XIcon}
      intent="subtle"
      size="m"
      variant="ghost"
      {...closeButtonProps}
    />
  );

  const body = (
    <>
      <div {...headerProps}>
        {placement === 'left' && closeButton}
        {titleText !== null && (
          <div {...titleProps}>
            <Heading as="h2" intent="neutral" size="xs" {...headingProps}>
              {titleText}
            </Heading>
          </div>
        )}
        {placement === 'right' && closeButton}
      </div>
      <div {...contentProps}>{children}</div>
    </>
  );

  return createPortal(
    mode === 'temporary' ? (
      <dialog {...rootProps}>{body}</dialog>
    ) : (
      <aside {...rootProps}>{body}</aside>
    ),
    portalTarget,
  );
};
