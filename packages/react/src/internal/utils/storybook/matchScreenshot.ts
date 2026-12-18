export interface MatchScreenshotOptions {
  /** The element to capture, such as the wrapper a story renders its matrix in. */
  element: Element;
  /** The reference's name in kebab-case, unique within the story file. */
  name: string;
}

/**
 * Compares `element` with its committed reference screenshot, defined in
 * `apps/docs/.storybook/matchScreenshot.ts`. It does nothing in the Storybook
 * UI, or in a test run with no reference for its platform, such as on macOS.
 */
export async function matchScreenshot(
  options: MatchScreenshotOptions,
): Promise<void> {
  // The test setup adds this global at run time, so no declaration can type it.
  const { dyMatchScreenshot } = globalThis as {
    dyMatchScreenshot?: (options: MatchScreenshotOptions) => Promise<void>;
  };
  await dyMatchScreenshot?.(options);
}
