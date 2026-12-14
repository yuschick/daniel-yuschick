import { act, fireEvent, render, screen } from '@testing-library/react';
import { createElement, StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckIcon, CopyIcon } from '@dy/icons/react';

import { Announcer } from '../Announcer';
import type { UseCopyButtonOptions } from './CopyButton.types';
import { useCopyButton } from './useCopyButton';

/** Five seconds, written out so a change to the hook's own constant fails here. */
const COPIED_MS = 5000;
const FAILED = "Couldn't copy to the clipboard.";

const writeText = vi.fn<(text: string) => Promise<void>>();
const cancel = vi.fn<() => void>();
// A stand-in with only the `cancel` the hook calls, because jsdom has no
// Animation to build: nothing but a cast gives it that type.
const animate = vi.fn(() => ({ cancel }) as unknown as Animation);

/** jsdom has no clipboard, and neither has an insecure page: `undefined` is both. */
function stubClipboard(clipboard: Pick<Clipboard, 'writeText'> | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: clipboard,
  });
}

type HarnessProps = Partial<UseCopyButtonOptions>;

/** Gives the hook's props real elements, as CopyButton and Button do. */
function Harness(options: HarnessProps) {
  const {
    actionLabelProps,
    buttonProps,
    copiedLabelProps,
    isCopied,
    labelsProps,
    sweepProps,
  } = useCopyButton({
    buttonAndHTMLAttributes: {},
    text: 'The text',
    variant: 'outlined',
    ...options,
  });
  const { iconLeading, intent, size, variant, ...nativeProps } = buttonProps;

  return createElement(
    'button',
    {
      type: nativeProps.type,
      'aria-label': nativeProps['aria-label'],
      id: nativeProps.id,
      onClick: nativeProps.onClick,
      'data-icon': iconLeading === CheckIcon ? 'check' : 'copy',
      'data-is-copy-icon': String(iconLeading === CopyIcon),
      'data-look': `${String(intent)} ${String(size)} ${String(variant)}`,
    },
    createElement(
      'span',
      { ...labelsProps, 'data-testid': 'labels' },
      createElement('span', actionLabelProps, 'Copy short bio'),
      createElement('span', copiedLabelProps, 'Copied'),
    ),
    isCopied
      ? createElement('span', { ...sweepProps, 'data-testid': 'sweep' })
      : null,
  );
}

const renderButton = (options: HarnessProps = {}) =>
  render(createElement(Harness, options), { wrapper: Announcer });

/** Clicks the button and lets the clipboard's promise settle. */
async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
    await Promise.resolve();
  });
}

function advance(durationMs: number) {
  act(() => {
    vi.advanceTimersByTime(durationMs);
  });
}

const readRegion = (politeness: string) =>
  document.querySelector(`[aria-live="${politeness}"]`)?.textContent;

/** Both regions' text, once the next frame has written it. */
function readMessages() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
  return { assertive: readRegion('assertive'), polite: readRegion('polite') };
}

function expectCopied() {
  expect(screen.getByRole('button', { name: 'Copied' })).toBeDefined();
  expect(screen.getByRole('button').dataset.icon).toBe('check');
  expect(screen.getByTestId('labels').dataset.copied).toBe('true');
  expect(screen.getByTestId('sweep').getAttribute('aria-hidden')).toBe('true');
}

function expectAtRest() {
  expect(screen.getByRole('button', { name: 'Copy short bio' })).toBeDefined();
  expect(screen.getByRole('button').dataset.isCopyIcon).toBe('true');
  expect(screen.getByTestId('labels').hasAttribute('data-copied')).toBe(false);
  expect(screen.queryByTestId('sweep')).toBeNull();
}

describe('useCopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    cancel.mockReset();
    animate.mockClear();
    Element.prototype.animate = animate;
    stubClipboard({ writeText });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'clipboard');
    Reflect.deleteProperty(Element.prototype, 'animate');
  });

  it('gives the Button its look and its native attributes', () => {
    renderButton({
      buttonAndHTMLAttributes: { id: 'bio' },
      variant: 'ghost',
    });
    const button = screen.getByRole('button');

    expect(button.dataset.look).toBe('strong s ghost');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.id).toBe('bio');
    expectAtRest();
  });

  it("writes the text inside the click, then calls the consumer's onClick", () => {
    writeText.mockReturnValue(new Promise(() => undefined));
    const onClick = vi.fn();
    renderButton({ buttonAndHTMLAttributes: { onClick } });

    fireEvent.click(screen.getByRole('button'));

    expect(writeText).toHaveBeenCalledExactlyOnceWith('The text');
    expect(onClick).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: 'click' }),
    );
    expect(writeText).toHaveBeenCalledBefore(onClick);
    expectAtRest();
  });

  it('shows Copied, announces it politely, and ends after five seconds', async () => {
    renderButton();

    await click();
    expectCopied();
    expect(readMessages()).toEqual({ assertive: '', polite: 'Copied' });

    advance(COPIED_MS - 100);
    expectCopied();
    advance(100);
    expectAtRest();
  });

  it('sweeps toward the inline start for exactly as long', async () => {
    renderButton();

    await click();

    expect(animate).toHaveBeenCalledExactlyOnceWith(
      [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }],
      { duration: COPIED_MS, easing: 'linear', fill: 'forwards' },
    );
    expect(animate.mock.contexts[0]).toBe(screen.getByTestId('sweep'));
  });

  it('restarts the timer, the sweep and the announcement on another copy', async () => {
    renderButton();

    await click();
    expect(readMessages().polite).toBe('Copied');
    advance(4000);
    await click();

    expect(cancel).toHaveBeenCalledOnce();
    expect(animate).toHaveBeenCalledTimes(2);
    // Emptied, then written again in the next frame, so it's read again.
    expect(readRegion('polite')).toBe('');
    expect(readMessages().polite).toBe('Copied');

    advance(4000);
    expectCopied();
    advance(1000);
    expectAtRest();
  });

  it('stays as it was and announces it when the write is rejected', async () => {
    writeText.mockRejectedValue(new Error('Denied'));
    renderButton();

    await click();

    expectAtRest();
    expect(animate).not.toHaveBeenCalled();
    expect(readMessages()).toEqual({ assertive: '', polite: FAILED });
  });

  it('stays as it was and announces it when there is no clipboard', async () => {
    stubClipboard(undefined);
    renderButton();

    await click();

    expectAtRest();
    expect(readMessages()).toEqual({ assertive: '', polite: FAILED });
  });

  it('lets Copied run out on its own timer when a later copy fails', async () => {
    renderButton();
    await click();
    advance(3000);
    writeText.mockRejectedValue(new Error('Denied'));

    await click();

    expectCopied();
    expect(cancel).not.toHaveBeenCalled();
    expect(readMessages().polite).toBe(FAILED);
    advance(2000);
    expectAtRest();
  });

  it('copies the text of the latest render, and keeps showing Copied', async () => {
    const { rerender } = renderButton();
    await click();

    rerender(createElement(Harness, { text: 'New text' }));
    expectCopied();
    expect(cancel).not.toHaveBeenCalled();

    await click();
    expect(writeText).toHaveBeenLastCalledWith('New text');
  });

  it('clears the timer and cancels the sweep when it unmounts while copied', async () => {
    const { unmount } = renderButton();
    await click();

    unmount();

    expect(cancel).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('starts nothing when it unmounts during the write, and still announces it', async () => {
    let finishWrite: () => void = () => undefined;
    writeText.mockReturnValue(
      new Promise((resolve) => {
        finishWrite = resolve;
      }),
    );
    const { rerender } = renderButton();
    await click();

    rerender(createElement('p', null, 'Gone'));
    await act(async () => {
      finishWrite();
      await Promise.resolve();
    });

    expect(animate).not.toHaveBeenCalled();
    expect(readMessages().polite).toBe('Copied');
  });

  it('leaves one timer and one sweep running in Strict Mode', async () => {
    render(
      createElement(
        StrictMode,
        null,
        createElement(Announcer, null, createElement(Harness)),
      ),
    );

    await click();
    expectCopied();
    expect(animate.mock.calls.length - cancel.mock.calls.length).toBe(1);
    expect(readMessages().polite).toBe('Copied');

    advance(COPIED_MS);
    expectAtRest();
    expect(animate.mock.calls).toHaveLength(cancel.mock.calls.length);
  });

  it.each([
    {
      options: {},
      rest: 'Copy short bio',
      copied: 'Copied',
    },
    {
      options: { ariaLabel: 'Copy short bio: Daniel' },
      rest: 'Copy short bio: Daniel',
      copied: 'Copied',
    },
    {
      options: { copiedAriaLabel: 'Copied: short bio' },
      rest: 'Copy short bio',
      copied: 'Copied: short bio',
    },
    {
      options: {
        ariaLabel: 'Copy short bio: Daniel',
        copiedAriaLabel: 'Copied: short bio',
      },
      rest: 'Copy short bio: Daniel',
      copied: 'Copied: short bio',
    },
  ])('is named "$rest", then "$copied"', async ({ copied, options, rest }) => {
    renderButton(options);
    const button = screen.getByRole('button', { name: rest });

    await click();

    expect(screen.getByRole('button', { name: copied })).toBe(button);
    expect(button.hasAttribute('aria-label')).toBe(
      'copiedAriaLabel' in options,
    );
  });

  it("throws useAnnouncer's error without an Announcer above it", () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(createElement(Harness))).toThrow(
      'useAnnouncer must be used inside Announcer.',
    );
  });
});
