'use client';

import { ChevronRightIcon } from '@dy/icons/react';

import { Icon } from '../Icon';
import { Typography } from '../Typography';
import type { DisclosureProps } from './Disclosure.types';
import { useDisclosure } from './useDisclosure';
import { useDisclosureElement } from './useDisclosureElement';

export const Disclosure = function Disclosure({
  ref: externalRef,
  children,
  defaultIsOpen = false,
  // Intentionally `undefined` by default: set, it makes the state controlled (RX-07).
  isOpen,
  onIsOpenChange,
  // Intentionally `undefined` by default: set, it takes precedence over local state (RX-09).
  store,
  // Intentionally `undefined` by default: the visible label is then the name (D8).
  summaryAriaLabel,
  summaryText,
  ...htmlAttributes
}: DisclosureProps) {
  const localStore = useDisclosure(
    isOpen === undefined
      ? { defaultIsOpen, onIsOpenChange }
      : { isOpen, onIsOpenChange },
  );
  const { chevronProps, panelProps, rootProps, summaryProps } =
    useDisclosureElement({
      externalRef,
      htmlAttributes,
      store: store ?? localStore,
      summaryAriaLabel,
      summaryText,
    });

  return (
    <details {...rootProps}>
      <summary {...summaryProps}>
        <span {...chevronProps}>
          <Icon icon={ChevronRightIcon} size="s" />
        </span>
        <Typography as="span" size="m" weight="strong">
          {summaryText}
        </Typography>
      </summary>
      <div {...panelProps}>{children}</div>
    </details>
  );
};
