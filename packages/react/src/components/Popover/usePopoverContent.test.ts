import type { Placement } from '@package-types/common';
import { act, render, screen } from '@testing-library/react';
import { createElement, Fragment, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePopover } from './usePopover';
import { usePopoverContent } from './usePopoverContent';

const PANEL_ID = 'menu-panel';

interface PopoverHarnessProps {
  defaultIsOpen?: boolean;
  hasTrigger?: boolean;
  isOpen?: boolean;
  onIsOpenChange?: (isOpen: boolean) => void;
  panelRef?: React.Ref<HTMLDivElement>;
  placement?: Placement;
}

/** Renders a trigger and a panel the way Popover's parts do, with plain elements. */
function PopoverHarness({
  defaultIsOpen = false,
  hasTrigger = true,
  isOpen,
  onIsOpenChange,
  panelRef,
  placement = 'bottom-start',
}: PopoverHarnessProps) {
  const store = usePopover(
    isOpen === undefined
      ? { defaultIsOpen, onIsOpenChange }
      : { isOpen, onIsOpenChange },
  );
  const [isShown, setIsShown] = useState(false);
  const { panelProps } = usePopoverContent({
    externalRef: panelRef,
    htmlAttributes: { 'aria-describedby': 'hint' },
    id: PANEL_ID,
    isShown,
    placement,
    setIsShown,
    store,
  });

  return createElement(
    Fragment,
    null,
    createElement(
      'button',
      { type: 'button', onClick: store.open },
      'Open from elsewhere',
    ),
    hasTrigger
      ? createElement(
          'button',
          {
            'data-shown': String(isShown),
            popoverTarget: PANEL_ID,
            type: 'button',
          },
          'Menu',
        )
      : null,
    createElement(
      'div',
      { ...panelProps, 'data-testid': 'panel' },
      createElement('a', { href: '#about' }, 'About'),
    ),
    createElement('button', { type: 'button' }, 'Page action'),
  );
}

// jsdom has no Popover API, so these stand in for the browser's: `beforetoggle`
// fires synchronously, hiding returns focus to the element focused when the
// panel opened if focus was inside, and `toggle` is queued after.
const openPanels = new Set<Element>();
const openers = new Map<Element, Element | null>();

function dispatchToggle({
  element,
  newState,
  type,
}: {
  element: Element;
  newState: 'closed' | 'open';
  type: 'beforetoggle' | 'toggle';
}) {
  element.dispatchEvent(
    Object.assign(new Event(type), {
      newState,
      oldState: newState === 'open' ? 'closed' : 'open',
    }),
  );
}

const showPopover = vi.fn(function showPopover(
  this: HTMLElement,
  _options?: { source?: HTMLElement },
) {
  if (openPanels.has(this)) {
    return;
  }
  dispatchToggle({ element: this, newState: 'open', type: 'beforetoggle' });
  openers.set(this, document.activeElement);
  openPanels.add(this);
  queueMicrotask(() => {
    dispatchToggle({ element: this, newState: 'open', type: 'toggle' });
  });
});

const hidePopover = vi.fn(function hidePopover(this: HTMLElement) {
  if (!openPanels.has(this)) {
    return;
  }
  dispatchToggle({ element: this, newState: 'closed', type: 'beforetoggle' });
  openPanels.delete(this);
  const opener = openers.get(this);
  if (this.contains(document.activeElement)) {
    if (opener instanceof HTMLElement && opener !== document.body) {
      opener.focus();
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }
  queueMicrotask(() => {
    dispatchToggle({ element: this, newState: 'closed', type: 'toggle' });
  });
});

/** Flushes the queued `toggle` event and the renders it causes. */
const flushToggle = () =>
  act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

/**
 * Marks the panel open as React attaches it, before any effect runs, standing
 * in for a native open from a click on the trigger before hydration (D32).
 */
function markOpenOnAttach(panel: HTMLDivElement | null) {
  if (panel) {
    openPanels.add(panel);
  }
}

const readPanel = () => screen.getByTestId('panel');
const readTrigger = () => screen.getByRole('button', { name: 'Menu' });
const readAboutLink = () => screen.getByRole('link', { name: 'About' });

// jsdom's own styles hide every `[popover]` the stubs above open, and it won't
// focus inside a hidden element. This shows them, standing in for
// `:popover-open`. jsdom ranks its own rule by specificity alone, so this needs
// `!important` to win.
const panelStyle = document.createElement('style');
panelStyle.textContent = '[popover] { display: block !important; }';

describe('usePopoverContent', () => {
  beforeEach(() => {
    document.head.append(panelStyle);
    Object.defineProperty(HTMLElement.prototype, 'showPopover', {
      configurable: true,
      value: showPopover,
    });
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
      configurable: true,
      value: hidePopover,
    });
    // jsdom's selector engine doesn't know `:popover-open`.
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function matches(
      this: Element,
      selector: string,
    ) {
      return selector === ':popover-open'
        ? openPanels.has(this)
        : this.closest(selector) === this;
    });
  });

  afterEach(() => {
    panelStyle.remove();
    vi.restoreAllMocks();
    vi.clearAllMocks();
    openPanels.clear();
    openers.clear();
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
  });

  describe('the panel', () => {
    it('is a popover="auto" with the id the trigger targets', () => {
      render(createElement(PopoverHarness));

      expect(readPanel().getAttribute('popover')).toBe('auto');
      expect(readPanel().id).toBe(PANEL_ID);
      expect(readTrigger().getAttribute('popovertarget')).toBe(PANEL_ID);
    });

    it('has no role, name or tabindex of its own', () => {
      render(createElement(PopoverHarness));

      expect(readPanel().getAttribute('popover')).toBe('auto');
      expect(readPanel().hasAttribute('role')).toBe(false);
      expect(readPanel().hasAttribute('aria-label')).toBe(false);
      expect(readPanel().hasAttribute('tabindex')).toBe(false);
    });

    it('interpolates the panel and placement classes', () => {
      render(createElement(PopoverHarness, { placement: 'left-end' }));

      expect(readPanel().className).toMatch(/panel/);
      expect(readPanel().className).toMatch(/placement-left-end/);
    });

    it("merges the consumer's attributes and keeps its own id", () => {
      render(createElement(PopoverHarness));

      expect(readPanel().getAttribute('aria-describedby')).toBe('hint');
      expect(readPanel().id).toBe(PANEL_ID);
    });

    it("merges the consumer's ref with its own", async () => {
      const panelRef = { current: null };
      render(createElement(PopoverHarness, { defaultIsOpen: true, panelRef }));
      await flushToggle();

      expect(panelRef.current).toBe(readPanel());
      // Its own ref is the element it shows.
      expect(showPopover.mock.contexts).toEqual([readPanel()]);
    });
  });

  describe('state sync', () => {
    it('stays closed, and reports it shown only after its toggle event', async () => {
      render(createElement(PopoverHarness, { defaultIsOpen: true }));

      expect(readTrigger().dataset.shown).toBe('false');
      await flushToggle();
      expect(readTrigger().dataset.shown).toBe('true');
    });

    it('starts closed and shows the panel only when asked', async () => {
      render(createElement(PopoverHarness));
      await flushToggle();

      expect(showPopover).not.toHaveBeenCalled();
      expect(readTrigger().dataset.shown).toBe('false');

      act(() => {
        screen.getByRole('button', { name: 'Open from elsewhere' }).click();
      });
      await flushToggle();
      expect(showPopover).toHaveBeenCalledOnce();
    });

    it('shows the panel with the trigger as its source when the state opens', async () => {
      render(createElement(PopoverHarness, { defaultIsOpen: true }));
      await flushToggle();

      expect(showPopover).toHaveBeenCalledExactlyOnceWith({
        source: readTrigger(),
      });
      expect(openPanels.has(readPanel())).toBe(true);
    });

    it('shows the panel with no source when no trigger targets it', async () => {
      render(
        createElement(PopoverHarness, {
          defaultIsOpen: true,
          hasTrigger: false,
        }),
      );
      await flushToggle();

      expect(showPopover).toHaveBeenCalledOnce();
      expect(showPopover.mock.calls[0]).toEqual([]);
    });

    it('takes a native open and close into the state and the callback', async () => {
      const onIsOpenChange = vi.fn();
      render(createElement(PopoverHarness, { onIsOpenChange }));

      act(() => {
        readPanel().showPopover();
      });
      await flushToggle();
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(readTrigger().dataset.shown).toBe('true');

      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();
      expect(onIsOpenChange).toHaveBeenCalledTimes(2);
      expect(onIsOpenChange).toHaveBeenLastCalledWith(false);
      expect(readTrigger().dataset.shown).toBe('false');
    });

    it('calls the callback once for an open the state asked for', async () => {
      const onIsOpenChange = vi.fn();
      render(createElement(PopoverHarness, { onIsOpenChange }));

      act(() => {
        screen.getByRole('button', { name: 'Open from elsewhere' }).click();
      });
      await flushToggle();

      expect(showPopover).toHaveBeenCalledOnce();
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    });

    it('hides the panel when the controlled state closes', async () => {
      const { rerender } = render(
        createElement(PopoverHarness, { isOpen: true }),
      );
      await flushToggle();

      rerender(createElement(PopoverHarness, { isOpen: false }));
      await flushToggle();

      expect(hidePopover).toHaveBeenCalledOnce();
      expect(openPanels.has(readPanel())).toBe(false);
      expect(readTrigger().dataset.shown).toBe('false');
    });

    it('puts the panel back in step when a controlled parent refuses a change', async () => {
      const onIsOpenChange = vi.fn();
      render(createElement(PopoverHarness, { isOpen: false, onIsOpenChange }));

      act(() => {
        readPanel().showPopover();
      });
      await flushToggle();
      await flushToggle();

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(openPanels.has(readPanel())).toBe(false);
      expect(readTrigger().dataset.shown).toBe('false');
    });

    it('reopens the panel when a controlled parent refuses a light dismiss', async () => {
      const onIsOpenChange = vi.fn();
      render(createElement(PopoverHarness, { isOpen: true, onIsOpenChange }));
      await flushToggle();

      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();
      await flushToggle();

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      expect(openPanels.has(readPanel())).toBe(true);
      expect(readTrigger().dataset.shown).toBe('true');
    });

    it('adopts a panel the browser opened before hydration', async () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(PopoverHarness, {
          onIsOpenChange,
          panelRef: markOpenOnAttach,
        }),
      );
      await flushToggle();

      expect(hidePopover).not.toHaveBeenCalled();
      expect(showPopover).not.toHaveBeenCalled();
      expect(openPanels.has(readPanel())).toBe(true);
      expect(readTrigger().dataset.shown).toBe('true');
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    });

    it('closes an open panel from before hydration when a controlled parent refuses it', async () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(PopoverHarness, {
          isOpen: false,
          onIsOpenChange,
          panelRef: markOpenOnAttach,
        }),
      );
      await flushToggle();
      await flushToggle();

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(hidePopover).toHaveBeenCalledOnce();
      expect(openPanels.has(readPanel())).toBe(false);
      expect(readTrigger().dataset.shown).toBe('false');
    });
  });

  describe('focus return', () => {
    it('moves focus to the trigger when it closes from inside after a state open', async () => {
      render(createElement(PopoverHarness));
      const opener = screen.getByRole('button', {
        name: 'Open from elsewhere',
      });

      opener.focus();
      act(() => {
        opener.click();
      });
      await flushToggle();
      readAboutLink().focus();

      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();

      expect(document.activeElement).toBe(readTrigger());
    });

    it('moves focus to the trigger when focus fell back to the body', async () => {
      render(createElement(PopoverHarness, { defaultIsOpen: true }));
      await flushToggle();
      readAboutLink().focus();
      expect(document.activeElement).toBe(readAboutLink());

      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();

      expect(document.activeElement).toBe(readTrigger());
    });

    it('keeps focus where an outside click put it', async () => {
      render(createElement(PopoverHarness, { defaultIsOpen: true }));
      await flushToggle();
      expect(openPanels.has(readPanel())).toBe(true);
      readAboutLink().focus();
      const pageAction = screen.getByRole('button', { name: 'Page action' });

      // The click moves focus first, and light dismiss then hides the panel.
      pageAction.focus();
      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();

      expect(document.activeElement).toBe(pageAction);
    });

    it("doesn't move focus when it closes with focus outside", async () => {
      render(createElement(PopoverHarness, { defaultIsOpen: true }));
      await flushToggle();
      expect(openPanels.has(readPanel())).toBe(true);
      const pageAction = screen.getByRole('button', { name: 'Page action' });
      pageAction.focus();

      act(() => {
        readPanel().hidePopover();
      });
      await flushToggle();

      expect(document.activeElement).toBe(pageAction);
    });
  });

  it('removes its listeners on unmount', async () => {
    const onIsOpenChange = vi.fn();
    const { unmount } = render(
      createElement(PopoverHarness, { onIsOpenChange }),
    );
    const panel = readPanel();
    act(() => {
      dispatchToggle({ element: panel, newState: 'open', type: 'toggle' });
    });
    await flushToggle();
    expect(onIsOpenChange).toHaveBeenCalledOnce();

    unmount();
    dispatchToggle({ element: panel, newState: 'closed', type: 'toggle' });
    await flushToggle();

    expect(onIsOpenChange).toHaveBeenCalledOnce();
  });
});
