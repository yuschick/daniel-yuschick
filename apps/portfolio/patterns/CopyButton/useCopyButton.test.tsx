import { Announcer } from '@portfolio-patterns/Announcer';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CopyButton } from './CopyButton';
import type { CopyButtonProps } from './CopyButton.types';

const writeText = vi.fn<(text: string) => Promise<void>>();
const cancel = vi.fn<() => void>();
// A stand-in with only the `cancel` the hook calls: building a real
// Animation needs the Web Animations API, which jsdom doesn't have.
const animate = vi.fn(() => ({ cancel }) as unknown as Animation);

/** CopyButton's props without `text`, keeping each member of the union. */
type ButtonProps<Props> = Props extends unknown ? Omit<Props, 'text'> : never;

function renderButton(props: ButtonProps<CopyButtonProps>) {
  return render(
    <Announcer>
      <CopyButton {...props} text="The text" />
    </Announcer>,
  );
}

/** Clicks the button and lets the clipboard promise settle. */
async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
    await Promise.resolve();
  });
}

/** The polite region's text, once the next frame has set it. */
function politeMessage() {
  act(() => {
    vi.advanceTimersToNextFrame();
  });

  return document.querySelector('[aria-live="polite"]')?.textContent;
}

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    cancel.mockReset();
    animate.mockClear();
    // jsdom has no Web Animations API
    Element.prototype.animate = animate;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is named by its visible label, with no context', () => {
    renderButton({ label: 'Copy short bio' });

    expect(
      screen.getByRole('button', { name: 'Copy short bio' }),
    ).toBeDefined();
  });

  it('adds the context to a repeated label (D8)', () => {
    renderButton({ context: 'Official headshot', label: 'Copy alt text' });

    expect(
      screen.getByRole('button', { name: 'Copy alt text: Official headshot' }),
    ).toBeDefined();
  });

  it('copies its text, shows Copied in its name, and announces it (D7, D8, D10)', async () => {
    renderButton({ context: 'Official headshot', label: 'Copy alt text' });

    await click();

    expect(writeText).toHaveBeenCalledWith('The text');
    expect(
      screen.getByRole('button', { name: 'Copied: Official headshot' }),
    ).toBeDefined();
    expect(politeMessage()).toBe('Copied');
  });

  it('names what was copied while copied, when given a copied context (D8)', async () => {
    renderButton({
      context: 'Official headshot',
      copiedContext: 'Official headshot alt text',
      label: 'Copy alt text',
    });

    expect(
      screen.getByRole('button', { name: 'Copy alt text: Official headshot' }),
    ).toBeDefined();

    await click();

    expect(
      screen.getByRole('button', {
        name: 'Copied: Official headshot alt text',
      }),
    ).toBeDefined();
  });

  it('names the copied state by its visible label with no context', async () => {
    renderButton({ label: 'Copy short bio' });

    await click();

    expect(screen.getByRole('button', { name: 'Copied' })).toBeDefined();
  });

  it('reverts after five seconds, and a second copy restarts them (D7)', async () => {
    renderButton({ label: 'Copy short bio' });

    await click();
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    await click();
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(screen.getByRole('button', { name: 'Copied' })).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(
      screen.getByRole('button', { name: 'Copy short bio' }),
    ).toBeDefined();
  });

  it('sweeps over the copied five seconds, restarting on a second copy (D7)', async () => {
    renderButton({ label: 'Copy short bio' });

    await click();

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ duration: 5000 }),
    );

    await click();

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it('stays as it is and explains when the copy fails (D10)', async () => {
    writeText.mockRejectedValue(new Error('Denied'));
    renderButton({ label: 'Copy short bio' });

    await click();

    expect(
      screen.getByRole('button', { name: 'Copy short bio' }),
    ).toBeDefined();
    expect(animate).not.toHaveBeenCalled();
    expect(politeMessage()).toBe(
      "Couldn't copy. Select the text to copy it instead.",
    );
  });

  it('explains when there is no clipboard (D10)', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    renderButton({ label: 'Copy short bio' });

    await click();

    expect(politeMessage()).toBe(
      "Couldn't copy. Select the text to copy it instead.",
    );
  });

  it('keeps both labels in the button, hiding the one not shown', async () => {
    renderButton({ label: 'Copy short bio' });
    const button = screen.getByRole('button');

    expect(button.textContent).toContain('Copy short bio');
    expect(button.textContent).toContain('Copied');

    await click();

    expect(screen.getByText('Copy short bio').getAttribute('aria-hidden')).toBe(
      'true',
    );
  });
});
