export interface EmulatedMedia {
  forcedColors?: 'active' | 'none' | null;
  reducedMotion?: 'reduce' | 'no-preference' | null;
}

export interface BrowserCommands {
  /** Clicks the first match in the test frame as trusted input, which `userEvent` can't give. */
  clickElement: (selector: string) => Promise<void>;
  emulateMedia: (media: EmulatedMedia) => Promise<void>;
  forcePseudoState: (
    selector: string,
    pseudoClasses: string[],
  ) => Promise<void>;
  /** Presses a key as trusted input on whatever has focus, using Playwright's key names, such as `Escape`. */
  pressKey: (key: string) => Promise<void>;
}

/**
 * Returns the browser controls defined in `packages/storybook/.storybook/browserCommands.mjs`.
 *
 * @returns The commands during a Vitest run, or `undefined` in the Storybook UI, where only a real browser's own settings apply.
 */
export function getBrowserCommands(): BrowserCommands | undefined {
  return (globalThis as { dyBrowserCommands?: BrowserCommands })
    .dyBrowserCommands;
}
