import { logger } from '@package-internal/utils/logger';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDisclosure } from './useDisclosure';
import type { UseDisclosureOptions } from './useDisclosure';
import { useDisclosureElement } from './useDisclosureElement';
import type { UseDisclosureElementOptions } from './useDisclosureElement';

type DisclosureHarnessProps = Pick<
  UseDisclosureElementOptions,
  'externalRef' | 'summaryAriaLabel'
> & {
  children?: React.ReactNode;
  onToggle?: React.ToggleEventHandler<HTMLDetailsElement>;
  options?: UseDisclosureOptions;
  summaryText?: string;
};

/** Renders the elements the way Disclosure does, with plain text in place of Icon and Typography. */
function DisclosureHarness({
  children = 'Panel',
  externalRef,
  onToggle,
  options,
  summaryAriaLabel,
  summaryText = 'TL;DR',
}: DisclosureHarnessProps) {
  const store = useDisclosure(options);
  const { chevronProps, panelProps, rootProps, summaryProps } =
    useDisclosureElement({
      externalRef,
      htmlAttributes: { id: 'summary-of-work', onToggle },
      store,
      summaryAriaLabel,
      summaryText,
    });

  return createElement(
    'details',
    rootProps,
    createElement(
      'summary',
      summaryProps,
      createElement('span', chevronProps),
      summaryText,
    ),
    createElement('div', panelProps, children),
  );
}

const readDetails = (container: ParentNode) => {
  const details = container.querySelector('details');
  if (!details) {
    throw new Error('Expected the <details> to render.');
  }
  return details;
};

/** Sets `open` as the browser does on a click, then sends its `toggle` event. */
const toggleNatively = ({
  details,
  isOpen,
}: {
  details: HTMLDetailsElement;
  isOpen: boolean;
}) => {
  details.open = isOpen;
  fireEvent(details, new Event('toggle'));
};

describe('useDisclosureElement', () => {
  afterEach(() => {
    logger.clear('Disclosure');
    vi.restoreAllMocks();
  });

  describe('the label check', () => {
    const renderLabel = (
      props: Pick<DisclosureHarnessProps, 'summaryAriaLabel' | 'summaryText'>,
    ) => {
      // A throw in render also reaches React's own log.
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      return render(createElement(DisclosureHarness, props));
    };

    it('accepts a visible label alone, and sets no aria-label', () => {
      const { container } = renderLabel({});

      expect(
        container.querySelector('summary')?.hasAttribute('aria-label'),
      ).toBe(false);
    });

    it('accepts a name that contains the label, and sets it on the summary', () => {
      const { container } = renderLabel({ summaryAriaLabel: 'TL;DR: Posti' });

      expect(
        container.querySelector('summary')?.getAttribute('aria-label'),
      ).toBe('TL;DR: Posti');
      expect(readDetails(container).hasAttribute('aria-label')).toBe(false);
    });

    it('accepts a name that differs from the label only in case', () => {
      expect(() =>
        renderLabel({ summaryAriaLabel: 'Posti: tl;dr' }),
      ).not.toThrow();
    });

    it("reports a name that doesn't contain the label", () => {
      expect(() =>
        renderLabel({ summaryAriaLabel: 'Summary of Posti' }),
      ).toThrow(/summaryAriaLabel/);
    });

    it('reports a name that differs from the label in spacing', () => {
      expect(() =>
        renderLabel({
          summaryAriaLabel: 'Key  points: Posti',
          summaryText: 'Key points',
        }),
      ).toThrow(/summaryAriaLabel/);
    });

    it('reports an empty name', () => {
      expect(() => renderLabel({ summaryAriaLabel: '' })).toThrow(
        /summaryAriaLabel/,
      );
    });

    it.each(['', '   '])('reports an empty label, "%s"', (summaryText) => {
      expect(() => renderLabel({ summaryText })).toThrow(/summaryText/);
    });
  });

  describe('the element and the state', () => {
    it("follows the element's open, once for each change", () => {
      const onIsOpenChange = vi.fn();
      const { container } = render(
        createElement(DisclosureHarness, { options: { onIsOpenChange } }),
      );
      const details = readDetails(container);

      toggleNatively({ details, isOpen: true });
      expect(onIsOpenChange).toHaveBeenLastCalledWith(true);

      toggleNatively({ details, isOpen: false });
      expect(onIsOpenChange).toHaveBeenLastCalledWith(false);
      expect(onIsOpenChange).toHaveBeenCalledTimes(2);
    });

    it('reads the element and not the event, which can come late', () => {
      const onIsOpenChange = vi.fn();
      const { container } = render(
        createElement(DisclosureHarness, { options: { onIsOpenChange } }),
      );
      const details = readDetails(container);

      // Opened and closed again before the one event for both.
      fireEvent(details, new Event('toggle'));

      expect(details.open).toBe(false);
      expect(onIsOpenChange).not.toHaveBeenCalled();
    });

    it("puts the element back each time a controlled parent doesn't accept", () => {
      const onIsOpenChange = vi.fn();
      const { container } = render(
        createElement(DisclosureHarness, {
          options: { isOpen: false, onIsOpenChange },
        }),
      );
      const details = readDetails(container);

      toggleNatively({ details, isOpen: true });
      expect(details.open).toBe(false);
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);

      // A second change, before the browser reports that it was put back.
      toggleNatively({ details, isOpen: true });
      expect(details.open).toBe(false);
      expect(onIsOpenChange).toHaveBeenCalledTimes(2);
    });

    it("runs the consumer's onToggle after the state has the change", () => {
      const calls: string[] = [];
      const { container } = render(
        createElement(DisclosureHarness, {
          onToggle: () => {
            calls.push('onToggle');
          },
          options: {
            onIsOpenChange: () => {
              calls.push('onIsOpenChange');
            },
          },
        }),
      );

      toggleNatively({ details: readDetails(container), isOpen: true });

      expect(calls).toEqual(['onIsOpenChange', 'onToggle']);
    });

    it('ignores a toggle from inside the panel', () => {
      const onIsOpenChange = vi.fn();
      const onInnerChange = vi.fn();
      const { container } = render(
        createElement(
          DisclosureHarness,
          { options: { onIsOpenChange } },
          createElement(DisclosureHarness, {
            options: { onIsOpenChange: onInnerChange },
          }),
        ),
      );
      const details = readDetails(container);
      const inner = readDetails(details);
      // The outer one's state hasn't heard of this, so a handler that didn't
      // check the target would report it.
      details.open = true;

      toggleNatively({ details: inner, isOpen: true });

      expect(onInnerChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(onIsOpenChange).not.toHaveBeenCalled();
    });

    it('gives the element to both refs', () => {
      const externalRef = { current: null };
      const { container } = render(
        createElement(DisclosureHarness, { externalRef }),
      );

      expect(externalRef.current).toBe(readDetails(container));
    });
  });

  describe('before hydration', () => {
    const hydrateToggled = async ({
      isOpen,
      options,
    }: {
      isOpen: boolean;
      options: UseDisclosureOptions;
    }) => {
      // React logs that `open` doesn't match the server's, which is true (D12).
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const host = document.createElement('div');
      document.body.replaceChildren(host);
      const tree = createElement(DisclosureHarness, { options });
      host.innerHTML = renderToString(tree);
      const details = readDetails(host);
      details.open = isOpen;

      const root = await act(() => Promise.resolve(hydrateRoot(host, tree)));
      return { details, root };
    };

    it.each([true, false])('takes open=%s from the element', async (isOpen) => {
      const onIsOpenChange = vi.fn();
      const { details, root } = await hydrateToggled({
        isOpen,
        options: { defaultIsOpen: !isOpen, onIsOpenChange },
      });

      expect(details.open).toBe(isOpen);
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(isOpen);
      act(() => {
        root.unmount();
      });
    });

    it("doesn't report it again when its toggle event comes late", async () => {
      const onIsOpenChange = vi.fn(() => {
        // Before React renders the new state.
        fireEvent(readDetails(document), new Event('toggle'));
      });
      const { root } = await hydrateToggled({
        isOpen: true,
        options: { onIsOpenChange },
      });

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      act(() => {
        root.unmount();
      });
    });

    it("puts the element back when a controlled parent doesn't accept", async () => {
      const onIsOpenChange = vi.fn();
      const { details, root } = await hydrateToggled({
        isOpen: true,
        options: { isOpen: false, onIsOpenChange },
      });

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await waitFor(() => {
        expect(details.open).toBe(false);
      });
      act(() => {
        root.unmount();
      });
    });
  });
});
