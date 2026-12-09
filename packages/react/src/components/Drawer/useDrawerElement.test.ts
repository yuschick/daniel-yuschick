import { logger } from '@package-internal/utils/logger';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createElement } from 'react';
import { createPortal } from 'react-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DrawerMode } from './Drawer.types';
import { useDrawer } from './useDrawer';
import { useDrawerElement } from './useDrawerElement';

interface DrawerHarnessProps {
  ariaLabel?: string;
  htmlTitle?: string;
  id?: string;
  isOpen: boolean;
  mode?: DrawerMode;
  onIsOpenChange?: (isOpen: boolean) => void;
  placement?: 'left' | 'right';
  renderInRef?: React.RefObject<HTMLElement | null>;
  title?: string;
}

/** Renders the parts the way Drawer does, with plain elements in place of Heading and IconButton. */
function DrawerHarness({
  ariaLabel,
  htmlTitle,
  id,
  isOpen,
  mode = 'temporary',
  onIsOpenChange,
  placement = 'right',
  renderInRef,
  title,
}: DrawerHarnessProps) {
  const store = useDrawer({ isOpen, onIsOpenChange });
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
    htmlAttributes: { id },
    htmlTitle,
    mode,
    placement,
    renderInRef,
    store,
    title,
  });

  if (!portalTarget) {
    return null;
  }

  const header = createElement(
    'div',
    headerProps,
    titleText === null
      ? null
      : createElement(
          'div',
          titleProps,
          createElement('h2', headingProps, titleText),
        ),
    createElement('button', { ...closeButtonProps, type: 'button' }, 'Close'),
  );
  const content = createElement(
    'div',
    contentProps,
    createElement('a', { href: '#content' }, 'Content link'),
  );

  return createPortal(
    createElement(
      mode === 'temporary' ? 'dialog' : 'aside',
      rootProps,
      header,
      content,
    ),
    portalTarget,
  );
}

const readDialog = () => {
  const dialog = document.querySelector('dialog');
  if (!dialog) {
    throw new Error('Expected the dialog to render.');
  }
  return dialog;
};

// jsdom has no modal dialog, so these stand in for the browser's: `close()`
// queues its `close` event, as the platform does.
const showModal = vi.fn(function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
});
const close = vi.fn(function close(this: HTMLDialogElement) {
  if (!this.hasAttribute('open')) {
    return;
  }
  this.removeAttribute('open');
  queueMicrotask(() => {
    this.dispatchEvent(new Event('close'));
  });
});

/** jsdom's selector engine doesn't know `:popover-open`, so it reads as never shown. */
function stubPopoverOpen() {
  return vi
    .spyOn(Element.prototype, 'matches')
    .mockImplementation(function matches(this: Element, selector: string) {
      // `closest` uses the same selector engine, without the spy.
      return selector === ':popover-open'
        ? false
        : this.closest(selector) === this;
    });
}

/** Flushes the queued `close` event and the renders it causes. */
const flushClose = () =>
  act(async () => {
    await Promise.resolve();
  });

describe('useDrawerElement', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: showModal,
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      configurable: true,
      value: close,
    });
  });

  afterEach(() => {
    // Unmount while the stand-ins exist, since unmounting closes the dialog.
    cleanup();
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
    vi.clearAllMocks();
    logger.clear('Drawer');
    document.body.style.overflow = '';
  });

  describe('where it renders', () => {
    it('renders into document.body by default', () => {
      render(createElement(DrawerHarness, { ariaLabel: 'Menu', isOpen: true }));

      expect(readDialog().parentElement).toBe(document.body);
    });

    it('renders into renderInRef.current', () => {
      const target = document.createElement('section');
      document.body.append(target);

      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          renderInRef: { current: target },
        }),
      );

      expect(readDialog().parentElement).toBe(target);
      target.remove();
    });

    it('falls back to document.body with a warning when current is null', () => {
      const warn = vi.spyOn(logger, 'warn');

      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          renderInRef: { current: null },
        }),
      );

      expect(readDialog().parentElement).toBe(document.body);
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ scope: 'Drawer' }),
      );
    });
  });

  describe('the accessible name', () => {
    it('is the heading when title is set, through aria-labelledby', () => {
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Fallback',
          isOpen: true,
          title: 'Menu',
        }),
      );
      const heading = screen.getByRole('heading', { name: 'Menu' });

      expect(readDialog().getAttribute('aria-labelledby')).toBe(heading.id);
      expect(readDialog().hasAttribute('aria-label')).toBe(false);
    });

    it('keeps a consumer id on the root apart from the heading id', () => {
      render(
        createElement(DrawerHarness, {
          id: 'site-menu',
          isOpen: true,
          title: 'Menu',
        }),
      );
      const heading = screen.getByRole('heading', { name: 'Menu' });

      expect(readDialog().id).toBe('site-menu');
      expect(heading.id).not.toBe('site-menu');
      expect(heading.id).not.toBe('');
    });

    it('is the aria-label when title is empty or only whitespace', () => {
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          title: '   ',
        }),
      );

      expect(screen.queryByRole('heading')).toBeNull();
      expect(readDialog().getAttribute('aria-label')).toBe('Menu');
      expect(readDialog().hasAttribute('aria-labelledby')).toBe(false);
    });

    it('puts htmlTitle on the native title attribute only', () => {
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          htmlTitle: 'Site menu',
          isOpen: true,
        }),
      );

      expect(readDialog().title).toBe('Site menu');
      expect(readDialog().getAttribute('aria-label')).toBe('Menu');
    });
  });

  it('interpolates the mode and placement classes', () => {
    render(
      createElement(DrawerHarness, {
        ariaLabel: 'Menu',
        isOpen: true,
        placement: 'left',
      }),
    );

    expect(readDialog().className).toMatch(/mode-temporary/);
    expect(readDialog().className).toMatch(/placement-left/);
  });

  describe('temporary', () => {
    it('opens with showModal() when isOpen is true on the first render', () => {
      render(createElement(DrawerHarness, { ariaLabel: 'Menu', isOpen: true }));

      expect(showModal).toHaveBeenCalledOnce();
      expect(readDialog().open).toBe(true);
    });

    it('stays closed in the DOM when isOpen is false', () => {
      render(
        createElement(DrawerHarness, { ariaLabel: 'Menu', isOpen: false }),
      );

      expect(showModal).not.toHaveBeenCalled();
      expect(readDialog().open).toBe(false);
    });

    it('closes with close() and never echoes it to the callback', async () => {
      const onIsOpenChange = vi.fn();
      const { rerender } = render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );

      rerender(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: false,
          onIsOpenChange,
        }),
      );
      await flushClose();

      expect(close).toHaveBeenCalledOnce();
      expect(readDialog().open).toBe(false);
      expect(onIsOpenChange).not.toHaveBeenCalled();
    });

    it('never echoes its own closes when their events arrive late', async () => {
      const onIsOpenChange = vi.fn();
      const renderOpen = (isOpen: boolean) =>
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen,
          onIsOpenChange,
        });
      const { rerender } = render(renderOpen(true));

      // Two closes, each followed by a reopen, before either queued `close`
      // event fires: a slow browser can run the next action first.
      rerender(renderOpen(false));
      rerender(renderOpen(true));
      rerender(renderOpen(false));
      rerender(renderOpen(true));
      await flushClose();

      expect(close).toHaveBeenCalledTimes(2);
      expect(readDialog().open).toBe(true);
      expect(onIsOpenChange).not.toHaveBeenCalled();
    });

    it('prevents cancel and asks to close instead', () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );
      const cancel = new Event('cancel', { cancelable: true });

      act(() => {
        readDialog().dispatchEvent(cancel);
      });

      expect(cancel.defaultPrevented).toBe(true);
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      expect(readDialog().open).toBe(true);
    });

    it('prevents Escape and asks to close, unless a child handled it', () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );
      const link = screen.getByRole('link', {
        hidden: true,
        name: 'Content link',
      });

      link.addEventListener(
        'keydown',
        (event) => {
          event.preventDefault();
        },
        { once: true },
      );
      fireEvent.keyDown(link, { key: 'Escape' });
      expect(onIsOpenChange).not.toHaveBeenCalled();

      const isNotCancelled = fireEvent.keyDown(link, { key: 'Escape' });
      expect(isNotCancelled).toBe(false);
      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('reopens after a browser close while isOpen stays true', async () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );

      // A browser can close a dialog itself, as on a second Escape.
      act(() => {
        readDialog().removeAttribute('open');
        readDialog().dispatchEvent(new Event('close'));
      });
      await flushClose();

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      expect(showModal).toHaveBeenCalledTimes(2);
      expect(readDialog().open).toBe(true);
    });

    it('asks to close once from the close button', () => {
      const onIsOpenChange = vi.fn();
      render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );

      fireEvent.click(screen.getByRole('button', { name: 'Close' }));

      expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    describe('backdrop', () => {
      const RECT = { bottom: 800, left: 100, right: 400, top: 0 };

      const renderOpen = (onIsOpenChange: (isOpen: boolean) => void) => {
        render(
          createElement(DrawerHarness, {
            ariaLabel: 'Menu',
            isOpen: true,
            onIsOpenChange,
          }),
        );
        vi.spyOn(readDialog(), 'getBoundingClientRect').mockReturnValue({
          ...RECT,
          height: RECT.bottom - RECT.top,
          toJSON: () => RECT,
          width: RECT.right - RECT.left,
          x: RECT.left,
          y: RECT.top,
        });
      };

      // jsdom's pointer events carry no coordinates, so a mouse event stands in.
      const pressAt = ({ clientX }: { clientX: number }) => {
        act(() => {
          readDialog().dispatchEvent(
            new MouseEvent('pointerdown', {
              bubbles: true,
              clientX,
              clientY: 100,
            }),
          );
        });
      };

      it('closes on a click outside the drawer', () => {
        const onIsOpenChange = vi.fn();
        renderOpen(onIsOpenChange);

        pressAt({ clientX: 20 });
        fireEvent.click(readDialog(), { clientX: 20, clientY: 100 });

        expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      });

      it("doesn't close on a click on the drawer's own padding", () => {
        const onIsOpenChange = vi.fn();
        renderOpen(onIsOpenChange);

        pressAt({ clientX: 200 });
        fireEvent.click(readDialog(), { clientX: 200, clientY: 100 });

        expect(onIsOpenChange).not.toHaveBeenCalled();
      });

      it("doesn't close on a drag that starts inside and ends outside", () => {
        const onIsOpenChange = vi.fn();
        renderOpen(onIsOpenChange);

        pressAt({ clientX: 200 });
        fireEvent.click(readDialog(), { clientX: 20, clientY: 100 });

        expect(onIsOpenChange).not.toHaveBeenCalled();
      });
    });

    it('locks page scroll while open and unlocks on close', async () => {
      const { rerender } = render(
        createElement(DrawerHarness, { ariaLabel: 'Menu', isOpen: true }),
      );

      expect(document.body.style.overflow).toBe('hidden');

      rerender(
        createElement(DrawerHarness, { ariaLabel: 'Menu', isOpen: false }),
      );
      await flushClose();

      expect(document.body.style.overflow).toBe('');
    });

    it('closes without the callback and unlocks scroll on unmount', async () => {
      const onIsOpenChange = vi.fn();
      const { unmount } = render(
        createElement(DrawerHarness, {
          ariaLabel: 'Menu',
          isOpen: true,
          onIsOpenChange,
        }),
      );
      const dialog = readDialog();

      unmount();
      await flushClose();

      expect(close).toHaveBeenCalledOnce();
      expect(dialog.open).toBe(false);
      expect(onIsOpenChange).not.toHaveBeenCalled();
      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('persistent', () => {
    it('renders the root with popover="manual" and never locks scroll', () => {
      const showPopover = vi.fn();
      Object.defineProperty(HTMLElement.prototype, 'showPopover', {
        configurable: true,
        value: showPopover,
      });
      const matches = stubPopoverOpen();

      try {
        render(
          createElement(DrawerHarness, {
            ariaLabel: 'Menu',
            isOpen: true,
            mode: 'persistent',
          }),
        );
        // jsdom can't show a popover, so the aside has no role to query.
        const aside = document.querySelector('aside');
        if (!aside) {
          throw new Error('Expected the aside to render.');
        }

        expect(aside.getAttribute('aria-label')).toBe('Menu');

        expect(aside.getAttribute('popover')).toBe('manual');
        expect(showPopover).toHaveBeenCalledOnce();
        expect(document.body.style.overflow).toBe('');
      } finally {
        matches.mockRestore();
        Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
      }
    });

    it('asks to close on Escape from inside unless a child handled it', () => {
      Object.defineProperty(HTMLElement.prototype, 'showPopover', {
        configurable: true,
        value: vi.fn(),
      });
      const matches = stubPopoverOpen();
      const onIsOpenChange = vi.fn();

      try {
        render(
          createElement(DrawerHarness, {
            ariaLabel: 'Menu',
            isOpen: true,
            mode: 'persistent',
            onIsOpenChange,
          }),
        );
        const link = screen.getByRole('link', {
          hidden: true,
          name: 'Content link',
        });

        link.addEventListener(
          'keydown',
          (event) => {
            event.preventDefault();
          },
          { once: true },
        );
        fireEvent.keyDown(link, { key: 'Escape' });
        expect(onIsOpenChange).not.toHaveBeenCalled();

        fireEvent.keyDown(link, { key: 'Escape' });
        expect(onIsOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      } finally {
        matches.mockRestore();
        Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
      }
    });
  });
});
